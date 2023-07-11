sap.ui.define(
  ["sap/ui/core/mvc/Controller"],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller) {
    "use strict";

    return Controller.extend("zppe0021.controller.DetailPO", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteDetailPO")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._para = oEvent.getParameter("arguments").para;
        this._POId = oEvent.getParameter("arguments").PO;

        this.Product = this.getOwnerComponent().getModel("Product").oData;
        const foundID = this.Product.findIndex(
          (element) => element.productionOrder == this._POId
        );
        // this.getView().bindElement("Product>/" + foundID);
        this.getView().bindElement(
          "/ProductionOrderListSet('" + this._POId + "')"
        );
      },
      onListPress: function (oEvent) {
        const label = oEvent.getSource().getLabel();
        let route;
        switch (label) {
          case "GI":
            route = "GI";
            break;
          case "GR":
            route = "GR";
            break;
          case "Flushing":
            route = "Flushing";
            break;
          case "Damaged Package":
            route = "DamageP";
            break;
          case "Time Confirmation":
            route = "TimeCon";
            break;
        }
        this.oRouter.navTo("RouteItem", {
          para: this._para,
          PO: this._POId,
          Item: route,
        });

        // var oCell = oEvent.getSource().getBindingContext("Product");
        // var PO = oCell.getProperty("productionOrder");
        // this.oRouter.navTo("DetailPO", {
        //   PO: PO,
        // });
      },
    });
  }
);
