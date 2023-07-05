sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ndc/BarcodeScanner"],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, BarcodeScanner) {
    "use strict";

    return Controller.extend("zppe0021.controller.Main", {
      onInit: function () {
        this.oRouter = this.getOwnerComponent().getRouter();
      },
      onExcutePress: function () {
        console.log(this.getView().getModel("ZPPE002_Product"));

        console.log(1);



        console.log(1);

        this.oRouter.navTo("RouteListPO", {
          para: "1",
        });
      },
      onScan: function () {
        sap.ndc.BarcodeScanner.scan(
          function (mResult) {
            alert(
              "We got a barcode\n" +
              "Result: " +
              mResult.text +
              "\n" +
              "Format: " +
              mResult.format +
              "\n" +
              "Cancelled: " +
              mResult.cancelled
            );
          },
          function (Error) {
            alert("Scanning failed: " + Error);
          },
          function (mParams) {
            alert("Value entered: " + mParams.newValue);

            //testsetsetset
          },
          "Enter Product Barcode",
          false,
          30,
          1,
          false
        );
      },
    });
  }
);