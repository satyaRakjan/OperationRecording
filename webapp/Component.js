/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "zppe0021/model/models",
    "sap/ui/core/routing/HashChanger",
  ],
  function (UIComponent, Device, models, HashChanger) {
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

        this.getRouter().initialize();

        this.setModel(models.createDeviceModel(), "device");
        this.setModel(this.getModel("ZPPE002_Product"));
        this.setModel(this.getModel("API_CV_ATTACHMENT_SRV1"));

        



        var getTempModel = jQuery.sap.storage(jQuery.sap.storage.Type.local).get("TempModel");
        var setLocal = {
          GI: [],
          GR: [],
          GRUsed: [],
          Flushing: [],
          TimeCon: [],
          Damage: []

        }

        if (getTempModel === null || getTempModel.length == 0) {
          jQuery.sap.storage(jQuery.sap.storage.Type.local).put("TempModel", setLocal);
        }
        if (Object.keys(getTempModel).length !== Object.keys(setLocal).length) {

          jQuery.sap.storage(jQuery.sap.storage.Type.local).put("TempModel", setLocal);

          var myLocation = location;
          myLocation.reload();



        }
        console.log(getTempModel)
        // window.addEventListener('popstate', this.checkUrl.bind(this));
        // window.addEventListener('hashchange',  this.checkUrl.bind(this));
        window.addEventListener("hashchange", (event) => {
          // console.log(event)
          // console.log(`Hash changed from ${event.oldURL}`);
        });
        // setInterval( this.checkUrl.bind(this), 1000);
        // if(getTempModel){}

        // window.addEventListener("beforeunload", this.onBeforeUnload.bind(this));
        // window.addEventListener("unload", this.onUnload.bind(this));
      },

      onBeforeUnload: function (event) {
        // Your custom logic here
        var unsavedChanges = true; // Check if there are unsaved changes
        if (unsavedChanges) {
          event.preventDefault();
          event.returnValue =
            "Changes you made may not be saved. Are you sure you want to leave?"; // Modern browsers require this assignment
        }
      },
      onUnload: function () {
        // console.log(true);
        // // Navigate to the first page
        // var oRouter = sap.m.routing.Router.getRouter();
        // oRouter.navTo("RouteMain"); // Replace "firstPage" with your actual route name
      },
    });
  }
);
