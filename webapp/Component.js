/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define(
  ["sap/ui/core/UIComponent", "sap/ui/Device", "zppe0021/model/models"],
  function (UIComponent, Device, models) {
    "use strict";

    return UIComponent.extend("zppe0021.Component", {
      metadata: {
        manifest: "json",
      },

      /**
       * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
       * @public
       * @override
       */
      init: function () {
        // call the base component's init function
        UIComponent.prototype.init.apply(this, arguments);
        // enable routing
        this.getRouter().initialize();

        // -- Set Public
        // this.g_router = this.getRouter().initialize();
        // sap.ui.getCore().setModel(this.g_router, "G_Router");

        // this.model = this.getModel('ZPPE002_Product');
        // sap.ui
        //   .getCore()
        //   .setModel(this.getModel("ZPPE002_Product"), "G_ZPPE002_Product");

        // set the device model
        this.setModel(models.createDeviceModel(), "device");
        this.setModel(this.getModel("ZPPE002_Product"));
      },
    });
  }
);
