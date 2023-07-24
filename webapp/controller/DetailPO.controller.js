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
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteDetailPO")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        // this.Product = this.getOwnerComponent().getModel("Product").oData;
        // const foundID = this.Product.findIndex(
        //   (element) => element.productionOrder == this._POId
        // );
        // this.getView().bindElement("Product>/" + foundID);
        this.getView().bindElement(
          "/ProductionOrderListSet('" + this._POId + "')"
        );
      },
      onListPress: function (oEvent) {
        const label = oEvent.getSource().getLabel();
        let route, routeName;
        switch (label) {
          case "GI":
            // route = "GI";
            routeName = "RouteGI";

            break;
          case "GR":
            // route = "GR";
            routeName = "RouteGR";
            break;
          case "Flushing":
            route = "Flushing";
            break;
          case "Damaged Package":
            routeName = "RouteDamageP";
            // route = "DamageP";
            break;
          case "Time Confirmation":
            route = "TimeCon";
            break;
        }

        // var oTargetOptions = {
        //   name: tragetName,
        //   viewId: viewId,
        //   viewName: viewName,
        // };
        // this.oRouter.getTargets().addTarget(tragetName, oTargetOptions);
        // this.oRouter._oRoutes["RouteItem"]._oConfig.target = [];
        // this.oRouter._oRoutes["RouteItem"]._oConfig.target.push(tragetName);
        var oRouter = this.getOwnerComponent().getRouter();
        oRouter.navTo(routeName, {
          PO: this._POId,
          Plant: this._Plant,
          // Item: route,
        });
        // this.oRouter.navTo("RouteItem", {
        //   para: this._para,
        //   PO: this._POId,
        //   Item: route,
        // });

        // var oCell = oEvent.getSource().getBindingContext("Product");
        // var PO = oCell.getProperty("productionOrder");
        // this.oRouter.navTo("DetailPO", {
        //   PO: PO,
        // });
      },
    });
  }
);
