sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("zppe0021.controller.TimeCon.TimeConfWork", {
    onInit() {



    },

    _onNextPress: function (oEvent) {


      sap.ui.getCore().getModel("G_Router").navTo("RouteDetailItem", {
        PO: 1,
        para: 2,
        Item: 'TimeConDetail',
        ItemNo: 4,
      })



    },
  });
});