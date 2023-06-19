sap.ui.define(
  ["sap/ui/core/mvc/Controller"],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller) {
    "use strict";

    return Controller.extend("zppe0021.controller.ListPO", {
      onInit: function () {
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteListPO")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._para = oEvent.getParameter("arguments").para;
        // this.Product = this.getOwnerComponent().getModel("Procuct");
        // var oModel = new JSONModel(this.Product);oEvent.getParameter("arguments")
        // this.getView().setModel(this.Product, "Product");
      },
      titleClicked: function () {},
      onPOPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Product");
        var PO = oCell.getProperty("productionOrder");
        this.oRouter.navTo("RouteDetailPO", {
          PO: PO,
          para: this._para,
        });
      },
    });
  }
);
