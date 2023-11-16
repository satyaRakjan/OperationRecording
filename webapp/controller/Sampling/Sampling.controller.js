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
          ProductCodeList: [],
          messageNoti: [],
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
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              var result = { Filter: oFilter, Data: oData };
              resolve(result);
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
    });
  }
);
