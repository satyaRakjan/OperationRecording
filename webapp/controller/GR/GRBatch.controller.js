sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  function (BaseController, JSONModel, Filter, FilterOperator) {
    "use strict";

    return BaseController.extend("zppe0021.controller.GI.GIBatch", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteGRBatch")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Order = oEvent.getParameter("arguments").Order;
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oFilter = [];
        // this._oModel.read("/" + "ZPPE002LogSet" + "?", {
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

        var oModel = new JSONModel({
          title: "Batch",
          header: this._POId,
          Order: this._Order,
        });

        this.getView().setModel(oModel, "GRBatch");
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Product");
        var getItem = oCell.getModel().getProperty(oCell.getPath());

        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItem", "getItem", { ItemNo: getItem.ItemNo });
      },
      _handleAdd: function () {
        if (!this.oMPDialog) {
          this.oMPDialog = this.loadFragment({
            id: this.createId("addPoFragment"),
            name: "zppe0021.view.fragment.addPo",
            autoPrefixId: false,
          });
        }
        this.oMPDialog.then(
          function (oDialog) {
            this.oDialog = oDialog;
            this.oDialog.open();
          }.bind(this)
        );
      },
      _onSearchTable: function (oEvent) {
        var aFilters = [];
        var sQuery = oEvent.getSource().getValue();
        if (sQuery && sQuery.length > 0) {
          var filter = new Filter(
            "productionOrder",
            FilterOperator.Contains,
            sQuery
          );
          aFilters.push(filter);
        }

        // update list binding
        var oElementTable = sap.ui.core.Fragment.byId(
          this.createId("addPoFragment"),
          "_addPotable"
        );
        var oBinding = oElementTable.getBinding("items");
        oBinding.filter(aFilters);
      },
      _onCancelButtonPress: function () {
        this.oDialog.close();
      },
      _onAddComponent: function () {
        this.oDialog.close();
      },
      _onCloseDialog: function () {
        this.oDialog.close();
      },
    });
  }
);
