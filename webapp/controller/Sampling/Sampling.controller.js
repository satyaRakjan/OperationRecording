sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/message/Message",
    "sap/ui/core/library",
    "sap/ui/model/Sorter",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Fragment,
    MessageBox,
    Message,
    library,
    Sorter
  ) {
    "use strict";

    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.Sampling.Sampling", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          ProductUnit: [],
          messageNoti: [],
          Qty: "",
          Unit: "",
          Approve: "",
        });
        this.getView().setModel(oModel, "Sampling");
        this.oRouter
          .getRoute("RouteSampling")
          .attachPatternMatched(this._onProductMatched, this);
      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");
          this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

        this._POModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");
        // this._Combine = jQuery.sap
        //   .storage(jQuery.sap.storage.Type.local)
        //   .get("ListCombineModel");

          if( this._Combine !== " "){
            this._currentPO  = oEvent.getParameter("arguments").Combine;
            // this._PassDB =oLocalStorage.get("ListCombineModel");
          }else{
            // this._PassDB =oLocalStorage.get("ListPOModel");
            this._currentPO = oEvent.getParameter("arguments").PO;
  
          }

        // if (this._POModel.CombinationOrder !== "") {
        //   this._PassDB = this._Combine;
        // } else {
        //   this._PassDB = this._POModel;
        // }

        // this._PassDB


        

        this._reFetchOrder();
        // OrderAdditionalSet
      },
      _reFetchOrder: async function(){
        
        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ]
        // if( this._Combine !== " "){
        //   setFilter.push(new Filter("ProductionOrder", "EQ", this._Combine))
        // }
        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          setFilter
        );
        var that = this;
        getOdata
        .then(
          function (data) {
            console.log(data)
            var getData = data.results;
            if(getData.length > 0){
              // var curentOrderObject = getData.find(item => item.ProductionOrder ===  that._currentPO);
              var OriginObject = getData.find(item => item.ProductionOrder ===  that._POId);
              // if(curentOrderObject){
              //   console.log(curentOrderObject)
              // }
              
              if(OriginObject){
                console.log(OriginObject)
                that._PassDB = OriginObject;

                that._POModel = OriginObject
              }

            }
            that._refreshView();

          }.bind(this)
        )
        .catch(function (oError) {
        
          that._refreshView();
          console.log(oError);
        });


      },
      _refreshView: function () {
        var oModel = this.getView().getModel("Sampling");
        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._POModel.ProductCode),
        ]);
        oModel.setProperty("/PO", this._PassDB);
        var that = this;
        this._oModel.read(
          "/OrderAdditionalSet('" + encodeURIComponent(this._POId) + "')?",
          {
            success: function (data) {
              oModel.setProperty("/Qty", data.SamplingQty);
              oModel.setProperty("/Unit", data.SamplingUnit);
              oModel.setProperty("/Approve", data.Approve);
              oModel.setProperty("/Cancelled", data.Cancelled);

              console.log(data);
            },
            error: function (error) {
              oModel.setProperty("/Qty", "");
              oModel.setProperty("/Unit", "");
              oModel.setProperty("/Approve", "");
              oModel.setProperty("/Cancelled", "");
              console.log(error);
            },
          }
        );

        getUnit
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              const uniqueArray = this.removeDuplicateObjects(oDataCopie);
              oModel.setProperty("/ProductUnit", uniqueArray);
            }.bind(this)
          )
          .catch(function (oError) {
            // MessageBox.error(oError);
            console.log(oError);
          });
      },
      removeDuplicateObjects: function (arr) {
        return arr.filter((obj, index, self) => {
          // Check if the index of the current object is the same as its first occurrence based on "UoM"
          return index === self.findIndex((o) => o.UoM === obj.UoM);
        });
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              // var result = { Filter: oFilter, Data: oData };
              resolve(oData);
            },
            error: (oError) => {
              MessageBox.error(oError);
              console.error(oError);
              reject(oError);
            },
          });
        });
      },
      highlightFormatter: function (sApprove,sCancel) {
          if (sApprove === true) {
            if(sCancel === true){
              return sap.ui.core.MessageType.Error;
            }else{
              return sap.ui.core.MessageType.Success;
            }
          } else if(sApprove === false) {
            if(sCancel === true){
              return sap.ui.core.MessageType.Error;
            }else{
              return sap.ui.core.MessageType.Warning;
            }
          } else{
            return sap.ui.core.MessageType.None;
          }
        
     
        
      },
      statusFormatter: function (sApprove,sCancel) {
        console.log(sApprove)
        console.log(sCancel)
          if (sApprove === true) {
            if(sCancel === true){
              return "Cancel";
            }else{
              return "Approved";
            }
          } else if(sApprove === false) {
            console.log(sCancel)
            if(sCancel === true){
              return "Reject";
            }else{
              return "Pending";
            }
          }else if(sApprove === ""){
            console.log(true)
            return "New";
          }
        
      },
      _handlePost: function (oEvent) {
        var getQty = this.getView().byId("Qty");
        var UnitSel = this.getView().byId("UnitSel");
        var QtyVal = getQty.getValue();
        var UnitVal = UnitSel.getSelectedKey();

        var oSelectedItem = UnitSel.getSelectedItem();

        var postData = {
          Order: this._POId,
          SamplingQty: QtyVal,
          SamplingUnit: UnitVal,
          Cancelled:false,
          Approve: false,
        };
        var that = this;
        this._oModel.create("/OrderAdditionalSet", postData, {
          success: function (data) {
            console.log("POST request successful", data);
            alert("POST request successful");
            that._reFetchOrder();
          },
          error: function (error) {
            console.error("Error in POST request", error);
            alert("Error in POST request");
          },
        });
      },
    });
  }
);
