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
<<<<<<< HEAD

=======
        console.log(1);
>>>>>>> 8e454841087458c66181e3c0d6f9698d18575f18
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
<<<<<<< HEAD
=======
            //testsetsetset
>>>>>>> 8e454841087458c66181e3c0d6f9698d18575f18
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
