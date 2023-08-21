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
        this.oRouter = this.getOwnerComponent().getRouter();

        // var filterbar = this.fetchOdata("SlocHelpSet", false, false);
        // filterbar
        //   .then(
        //     function (data) {
        //       console.log(this._oModel);
        //     }.bind(this)
        //   )
        //   .catch(function (oError) {
        //     alert(oError);
        //   });
        this.oRouter
          .getRoute("RouteListPO")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._Plant = oEvent.getParameter("arguments").Plant;
        var getFilter = sap.ui.getCore().getModel("goabalFilter");
        // var getFilter = [
        //   new Filter("ScheduledDate", "EQ", "20230605"),
        //   new Filter("Plant", "EQ", "2001"),
        //   new Filter("WorkCenter", "EQ", "TEST-BL2"),
        // ];
        // if (getFilter == undefined) {
        //   getFilter = [
        //     new Filter("ScheduledDate", "EQ", "20230605"),
        //     new Filter("Plant", "EQ", "2001"),
        //     new Filter("WorkCenter", "EQ", "TEST-BL2"),
        //   ];
        // }
        var getTabel = this.getView().byId("tablePO");

        var oBinding = getTabel.getBinding("items");
        oBinding.filter(getFilter);
        // console.log(this._oModel);
        // this.Product = this.getOwnerComponent().getModel("Procuct");
        // var oModel = new JSONModel(this.Product);oEvent.getParameter("arguments")
        // this.getView().setModel(this.Product, "Product");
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
      _handleEdit: function () {
        this._oModel.removeData();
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
          PO: passPO,
          Plant: this._Plant,
        });
      },
    });
  }
);
