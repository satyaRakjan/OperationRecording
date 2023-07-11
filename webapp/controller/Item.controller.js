sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/mvc/XMLView",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  function (BaseController, JSONModel, XMLView, Filter, FilterOperator) {
    "use strict";

    return BaseController.extend("zppe0021.controller.Item", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getView().setModel(this._oModel);
        console.log(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteItem")
          .attachPatternMatched(this._onProductMatched, this);

        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.subscribe("SubItem", "getItem", this._onItemPress, this);
      },
      _onProductMatched: function (oEvent) {
        this._para = oEvent.getParameter("arguments").para;
        this._POId = oEvent.getParameter("arguments").PO;
        this._Item = oEvent.getParameter("arguments").Item;
        this.Product = this.getOwnerComponent().getModel("Product");
        const foundID = this.Product.oData.findIndex(
          (element) => element.productionOrder == this._POId
        );
        // var oFilter = [];
        // oFilter.push(
        //   new Filter("ProductionOrder", FilterOperator.EQ, this._POId)
        // );
        // this._oModel.read("/" + "ComponentListReserSet" + "?", {
        //   filters: oFilter,
        //   method: "GET",
        //   success: (oData, respon) => {
        //     console.log(oData);
        //     console.log(respon);
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });
        // this.getView().bindElement("Product>/" + foundID);

        var viewName, setTiltle, getTable, oBinding, setfilter;
        switch (this._Item) {
          case "GI":
            viewName = "zppe0021.view.Items.GI";
            setTiltle = "GI";
            break;
          case "GR":
            viewName = "zppe0021.view.Items.GR";
            setTiltle = "GR";
            break;
          case "Flushing":
            viewName = "zppe0021.view.Items.Flushing";
            setTiltle = "Flushing";
            break;
          case "DamageP":
            viewName = "zppe0021.view.Items.DamageP";
            setTiltle = "Damaged Package";
            break;
          case "TimeCon":
            // viewName = "zppe0021.view.Items.TimeCon";
            viewName = "zppe0021.view.TimeCon.TimeConfOper";
            setTiltle = "Time Confirmation";
            break;
        }

        var oContainerLayout = this.getView().byId("containerLayout");
        var sNestedViewName = viewName;
        var that = this;
        XMLView.create({
          viewName: sNestedViewName,
        }).then(function (oNestedView) {
          oContainerLayout.removeAllContent();
          oContainerLayout.addContent(oNestedView);
          if (that._Item == "GI") {
            var getTable = oNestedView.byId("tableGI");
            var oBinding = getTable.getBinding("items");
            var setfilter = new Filter(
              "ProductionOrder",
              FilterOperator.EQ,
              that._POId
            );
            oBinding.filter(setfilter);
            // console.log(oBinding.getKeys());
          }
          // if (getTable) {
          //   getTable = this.getView().byId("tableGI");
          //   oBinding = getTable.getBinding("items");
          //   oBinding.filter(setfilter);

          // }
          // oNestedView.bindElement("Product>/" + foundID);
        });

        var oModel = new JSONModel({
          title: setTiltle,
        });

        this.getView().setModel(oModel, "setName");
      },

      _onItemPress: function (sChanel, sEvent, oData) {
        console.log(oData)
        this.oRouter.navTo("RouteDetailItem", {
          PO: this._POId,
          para: this._para,
          Item: this._Item,
          ItemNo: oData.ItemNo,
        });
      },
    });
  }
);
