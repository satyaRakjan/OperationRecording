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
        this._PassDB = this.getOwnerComponent()
          .getModel("ListPOModel")
          .getProperty("/component");
        var oModel = this.getView().getModel("DetailPo");
        oModel.setProperty("/ProductionOrder", this._PassDB);
        // var getFilter = sap.ui.getCore().getModel("goabalFilter");
        // var copieFilter = [...getFilter];
        // copieFilter.push(new Filter("ProductionOrder", "EQ", this._POId));
        // var getOdata = this.fetchOdata(
        //   "ProductionOrderListSet",
        //   false,
        //   copieFilter
        // );
        // console.log(this._POId);
        // getOdata
        //   .then(
        //     function (data) {
        //       console.log(data);
        //       // oModel.setProperty("/ProductionOrderListSet", data.results);
        //       // console.log(data.results);
        //       // sap.ui.getCore().setModel(setFilter, "goabalFilter");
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
      fetchOdata: function (EntityName, oExpand, oFilter) {
        var setFilter = [],
          setExpand = {
            $format: "json",
          };
        if (oFilter !== false) {
          setFilter = oFilter;
        }
        if (oExpand !== false) {
          setExpand = {
            $expand: oExpand,
            $format: "json",
          };
        }
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: setFilter,
            method: "GET",
            urlParameters: setExpand,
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
            routeName = "TimeCon";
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
