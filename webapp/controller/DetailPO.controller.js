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
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

        this._ListPO = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ProductionOrderList");
        console.log(this._PassDB);
        var oModel = this.getView().getModel("DetailPo");
        oModel.setProperty("/ProductionOrder", this._PassDB);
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
        var getID = oEvent.getSource().getId();
        console.log(oEvent);
        console.log(getID.includes("listGI"));
        let route, routeName;
        switch (true) {
          case getID.includes("listGI"):
            // route = "GI";
            routeName = "RouteGI";

            break;
          case getID.includes("listGR"):
            // route = "GR";
            routeName = "RouteGR";
            break;
          case getID.includes("listFlushing"):
            routeName = "RouteFlushing";
            break;
          case getID.includes("ListDP"):
            routeName = "RouteDamageP";
            // route = "DamageP";
            break;
          case getID.includes("listTC"):
            routeName = "RouteTimeCon";
            break;
          case getID.includes("ListSampling"):
            routeName = "RouteSampling";
            break;
          case getID.includes("ListGRUsed"):
            routeName = "RouteGRUsed";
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
        var passPO;
        console.log(this._PassDB);
        if (this._PassDB.CombinationOrder !== "") {
          if (
            routeName === "RouteGI" ||
            routeName === "RouteFlushing" ||
            routeName === "RouteTimeCon"
          ) {
            var getCombined = this._PassDB.CombinationOrder;
            var ComponentTemp = this._ListPO.find(function (val) {
              return val.ProductionOrder === getCombined;
            });

            passPO = ComponentTemp.ProductionOrder;
            // ComponentTemp.BaseUnit = ComponentTemp.Unit;
            jQuery.sap
              .storage(jQuery.sap.storage.Type.local)
              .put("ListCombineModel", ComponentTemp);
          } else {
            passPO = this._POId;
          }
        } else {
          passPO = this._POId;
        }
        //ถ้ามี combinoRder
        //ถ้า damage มี combinOrder

        var oRouter = this.getOwnerComponent().getRouter();
        oRouter.navTo(routeName, {
          PO: passPO,
          Plant: this._Plant,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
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
