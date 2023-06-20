sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("zppe0021.controller.Items.GI", {
    onInit() {
      console.log("GI");
      console.log(this.getView());
    },
  });
});
