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
        oModel.setProperty("/Qty", this._POModel.SamplingQty);
        oModel.setProperty("/Unit", this._POModel.SamplingUnit);

        getUnit
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              const uniqueArray = this.removeDuplicateObjects(oDataCopie);
              console.log(uniqueArray);
              oModel.setProperty("/ProductUnit", uniqueArray);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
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
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msgList = [];
        var msg;
        if (oType == "Cancel") {
          msg = "CancelGI";
        } else if (oType == "Delete") {
          msg = "ลบ";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData) => {
              oData.ItemSet.results.forEach((item) => {
                var message = {
                  title: "ProductCode: " + item.Material,
                  subtitle: "ItemNo: " + item.ItemNo,
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description:
                    "ProductCode: " +
                    item.Material +
                    " ItemNo: " +
                    item.ItemNo +
                    msg +
                    "สำเร็จ",
                };
                msgList.push(message);
              });
              resolve(msgList);
            },
            error: (oError) => {
              console.error(oError);
              reject(
                new Message({
                  message: "Error ",
                  type: MessageType.Error,
                  description: msg + "ไม่สำเร็จ",
                })
              );
            },
          });
        });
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
        };

        this._oModel.create("/OrderAdditionalSet", postData, {
          success: function (data) {
            console.log("POST request successful", data);
            alert("POST request successful");
          },
          error: function (error) {
            console.error("Error in POST request", error);
            alert("Error in POST request");
          },
        });

        console.log(QtyVal);
      },
    });
  }
);
