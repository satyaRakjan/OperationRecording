sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ui/model/Filter"],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, Filter) {
    "use strict";

    return Controller.extend("zppe0021.controller.ListPO", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteListPO")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._Plant = oEvent.getParameter("arguments").Plant;
        var getFilter = sap.ui.getCore().getModel("goabalFilter");
        if (getFilter == undefined) {
          getFilter = [
            new Filter("ScheduledDate", "EQ", "20230613"),
            new Filter("Plant", "EQ", "2001"),
            new Filter("WorkCenter", "EQ", "TEST-FL1"),
          ];
        }
        var getTabel = this.getView().byId("tablePO");

        var oBinding = getTabel.getBinding("items");
        // oBinding.filter(getFilter);
        console.log(this._oModel);
        // this.Product = this.getOwnerComponent().getModel("Procuct");
        // var oModel = new JSONModel(this.Product);oEvent.getParameter("arguments")
        // this.getView().setModel(this.Product, "Product");
      },

      titleClicked: function () {},
      onPOPress: function (oEvent) {
        // var oCell = oEvent.getSource().getBindingContext("Product");
        // var PO = oCell.getProperty("productionOrder");

        var oCell = oEvent.getSource().getBindingContext();
        var CombinationOrder = oCell.getProperty("CombinationOrder");
        var PO = oCell.getProperty("ProductionOrder");
        var passPO;
        if (CombinationOrder !== "") {
          passPO = CombinationOrder;
        } else {
          passPO = PO;
        }
        this.oRouter.navTo("RouteDetailPO", {
          PO: PO,
          Plant: this._Plant,
        });
      },
    });
  }
);
