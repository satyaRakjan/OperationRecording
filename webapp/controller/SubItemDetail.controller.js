sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("zppe0021.controller.SubItemDetail", {
    onInit() {
      var viewName = this.getView().getViewName();
      var setID;
      switch (viewName) {
        case "zppe0021.view.ItemsDetail.DetailGI":
          viewName = "zppe0021.view.Items.GI";
          setID = "GI";
          break;
        case "zppe0021.view.ItemsDetail.DetailGR":
          viewName = "zppe0021.view.Items.GR";
          setID = "GR";
          break;
        case "zppe0021.view.ItemsDetail.DetailFlushing":
          viewName = "zppe0021.view.Items.Flushing";
          break;
        case "zppe0021.view.Items.DetailDamageP":
          break;
        case "zppe0021.view.Items.DetailTimeCon":
          break;
      }
      this.objPage = this.getView().byId(setID);
      this.getForm = this.getView().byId("form" + setID);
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
