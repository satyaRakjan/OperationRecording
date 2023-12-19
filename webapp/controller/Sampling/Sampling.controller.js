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
        // this._PassDB = jQuery.sap
        //   .storage(jQuery.sap.storage.Type.local)
        //   .get("ListPOModel");
        this._POModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");
        this._Combine = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListCombineModel");
        if (this._POModel.CombinationOrder !== "") {
          this._PassDB = this._Combine;
        } else {
          this._PassDB = this._POModel;
        }

        // this._PassDB

        this._refreshView();
        // OrderAdditionalSet
      },
      _refreshView: function () {
        console.log(this._POModel);
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        var oModel = this.getView().getModel("Sampling");
        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._POModel.ProductCode),
        ]);
        var that = this;
        this._oModel.read(
          "/OrderAdditionalSet('" + this._POModel.ProductionOrder + "')?",
          {
            success: function (data) {
              oModel.setProperty("/Qty", data.SamplingQty);
              oModel.setProperty("/Unit", data.SamplingUnit);
              oModel.setProperty("/Approve", data.Approve);

              console.log(data);
            },
            error: function (error) {
              oModel.setProperty("/Qty", "");
              oModel.setProperty("/Unit", "");
              oModel.setProperty("/Approve", "");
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
      highlightFormatter: function (sStatus) {
        console.log(sStatus);
        if (sStatus.length === 0) {
          return sap.ui.core.MessageType.None;
        } else {
          if (sStatus == true) {
            return sap.ui.core.MessageType.Success;
          } else if (sStatus == false) {
            return sap.ui.core.MessageType.Warning;
          }
        }
      },
      statusFormatter: function (sStatus) {
        if (sStatus.length === 0) {
          return "";
        } else {
          if (sStatus == true) {
            return "Approved";
          } else if (sStatus == false) {
            return "Pending";
          }
        }
      },
      _handlePost: function (oEvent) {
        var getQty = this.getView().byId("Qty");
        var UnitSel = this.getView().byId("UnitSel");
        var QtyVal = getQty.getValue();
        var UnitVal = UnitSel.getSelectedKey();

        var oSelectedItem = UnitSel.getSelectedItem();

        // if (oSelectedItem) {
        //   // Get the selected key
        //   var sSelectedKey = UnitSel.getSelectedKey();

        //   // Get the binding context associated with the selected item
        //   var oBindingContext = oSelectedItem.getBindingContext("Sampling");

        //   console.log("Selected Key:", sSelectedKey);
        //   console.log("Binding Context:", oBindingContext.getObject());
        // } else {
        //   console.error("No item selected");
        // }
        // Define the data to be posted
        var postData = {
          Order: this._POModel.ProductionOrder,
          SamplingQty: QtyVal,
          SamplingUnit: UnitVal,
          Approve: false,
        };
        var that = this;
        this._oModel.create("/OrderAdditionalSet", postData, {
          success: function (data) {
            console.log("POST request successful", data);
            alert("POST request successful");
            that._refreshView();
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
