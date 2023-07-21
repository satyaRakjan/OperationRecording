sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  function (BaseController, Filter, FilterOperator) {
    "use strict";

    return BaseController.extend("zppe0021.controller.Items.GI", {
      onInit() {
        // this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

        this.setID = "GI";
        this.objPage = this.getView().byId(this.setID);
        this.getForm = this.getView().byId("form" + this.setID);
      },
      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("ObjectPageSectionGI");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setTitle("Order Components(" + count + ")");
      },
      _handleAdd: function () {
        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItem", "newComonent", {
          ItemNo: "newComonent",
        });
        // var oFilter = [];
        // oFilter.push(new Filter("Plant", FilterOperator.EQ, "2001"));
        // this._oModel.read("/" + "SlocHelpSet" + "?", {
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
        // if (!this.oMPDialog) {
        //   this.oMPDialog = this.loadFragment({
        //     id: this.createId("addPoFragment"),
        //     name: "zppe0021.view.fragment.addPo",
        //     autoPrefixId: false,
        //   });
        // }
        // this.oMPDialog.then(
        //   function (oDialog) {
        //     this.oDialog = oDialog;
        //     this.oDialog.open();
        //   }.bind(this)
        // );
      },
      _onItemPress: function (event) {
        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItem", "getItem", {
          ItemNo: "0",
        });
        // var getPageTitle = this.getView().byId("ObjectPageSectionGI");
        // const count = event.getParameter("total");
        // getPageTitle.setTitle("Order Components(" + count + ")");
      },
      _onEditForm: function () {
        this.objPage.setShowFooter(true);
        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItemDetail", "getForm", {
          getForm: this.getForm,
          edite: true,
        });
      },
      _onViewForm: function () {
        this.objPage.setShowFooter(false);
        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItemDetail", "getForm", {
          getForm: this.getForm,
          edite: false,
        });
      },
      _onSavePress: function () {
        this.objPage.setShowFooter(false);
        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItemDetail", "getForm", {
          getForm: this.getForm,
          edite: false,
        });
      },
      _onCancelPress: function () {
        this.objPage.setShowFooter(false);
        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItemDetail", "getForm", {
          getForm: this.getForm,
          edite: false,
        });
      },
    });
  }
);
