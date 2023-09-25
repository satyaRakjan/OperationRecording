sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/json/JSONModel",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, Filter, JSONModel) {
    "use strict";

    return Controller.extend("zppe0021.controller.ListPO", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          ProductionOrderListSet: [],
        });

        this.getView().setModel(oModel, "ListPO");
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
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        // var getFilter = sap.ui.getCore().getModel("goabalFilter");
        this._getFilter = this.getOwnerComponent()
          .getModel("FilterModel")
          .getProperty("/Filter");
        var oModel = this.getView().getModel("ListPO");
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
        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          false,
          this._getFilter
        );
        getOdata
          .then(
            function (data) {
              oModel.setProperty("/ProductionOrderListSet", data.results);
              console.log(data.results);
              oModel.refresh(true);
              // console.log(data.results);
              // sap.ui.getCore().setModel(setFilter, "goabalFilter");
            }.bind(this)
          )
          .catch(function (oError) {
            console.log(oError);
          });
        // var getTabel = this.getView().byId("tablePO");

        // var oBinding = getTabel.getBinding("items");
        // oBinding.filter(getFilter);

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
      _onTableUpate: function (event) {
        var getlistTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getlistTitle.setText("Production List (" + count + ")");
      },
      onPOPress: function (oEvent) {
        // var oCell = oEvent.getSource().getBindingContext("Product");
        // var PO = oCell.getProperty("productionOrder");
        var oModel = this.getView().getModel("ListPO");
        var oCell = oEvent.getSource().getBindingContext("ListPO");
        var CombinationOrder = oCell.getProperty("CombinationOrder");
        var PO = oCell.getProperty("ProductionOrder");
        var passPO;
        if (CombinationOrder !== "") {
          passPO = CombinationOrder;
        } else {
          passPO = PO;
        }
        var ComponentTemp = oModel
          .getProperty("/ProductionOrderListSet")
          .find(function (val) {
            return val.ProductionOrder === passPO;
          });

        this.getOwnerComponent()
          .getModel("ListPOModel")
          .setProperty("/component", ComponentTemp, null, true);
        // aItems.forEach(function (oItem) {
        //   var oBindingContext = oItem.getBindingContext(); // Get the binding context for the item
        //   if (oBindingContext) {
        //     var oData = oBindingContext.getObject(); // Retrieve the binding context's data object
        //     console.log(oData); // Output the data object for each item
        //   }
        // });

        this.oRouter.navTo("RouteDetailPO", {
          PO: passPO,
          Plant: this._Plant,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
        });
      },
    });
  }
);
