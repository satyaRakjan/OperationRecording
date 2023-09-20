sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, Filter) {
    "use strict";

    return Controller.extend("zppe0021.controller.DetailPO", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

        var oModel = new JSONModel({
          ProductionOrder: "",
        });
        console.log(this._oModel);
        this.getView().setModel(oModel, "DetailPo");
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteDetailPO")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = this.getOwnerComponent()
          .getModel("ListPOModel")
          .getProperty("/component");
        var oModel = this.getView().getModel("DetailPo");
        oModel.setProperty("/ProductionOrder", this._PassDB);

        // var oFilter = [
        //   new Filter("ProductionOrder", "EQ", this._POId),
        //   new Filter("ScheduledDate", "EQ", this._SchedDate),
        //   new Filter("Plant", "EQ", this._Plant),
        //   new Filter("WorkCenter", "EQ", this._WorkCenter),
        //   new Filter("ProductCode", "EQ", "I000000003"),
        // ];
        // var getOdata = this.fetchOdata("ProductionOrderListSet", oFilter);
        // getOdata
        //   .then(
        //     function (data) {
        //       console.log(data);

        //     }.bind(this)
        //   )
        //   .catch(function (oError) {
        //     console.log(oError);
        //   });
        // this.Product = this.getOwnerComponent().getModel("Product").oData;
        // const foundID = this.Product.findIndex(
        //   (element) => element.productionOrder == this._POId
        // );
        // this.getView().bindElement("Product>/" + foundID);
        // this.getView().bindElement(
        //   "/ProductionOrderListSet('" + this._POId + "')"
        // );
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            urlParameters: {
              $format: "json",
            },
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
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
            routeName = "RouteFlushing";
            break;
          case "Damaged Package":
            routeName = "RouteDamageP";
            // route = "DamageP";
            break;
          case "Time Confirmation":
            routeName = "RouteTimeCon";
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
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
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
