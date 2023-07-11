sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("zppe0021.controller.Items.GI", {
    onInit() {
      this.setID = "GI";
      this.objPage = this.getView().byId(this.setID);
      this.getForm = this.getView().byId("form" + this.setID);
    },
    _onTableUpate: function (event) {
      var getPageTitle = this.getView().byId("ObjectPageSectionGI");
      const count = event.getParameter("total");
      getPageTitle.setTitle("Order Components(" + count + ")");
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
});
