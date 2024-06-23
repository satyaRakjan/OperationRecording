/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "zppe0021/model/models",
    "sap/ui/core/routing/HashChanger",
    "sap/ui/model/json/JSONModel",
  ],
  function (UIComponent, Device, models, HashChanger, JSONModel) {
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
        var oModel = new JSONModel();
        this.setModel(oModel);

        // call the base component's init function
        UIComponent.prototype.init.apply(this, arguments);
        var oRouter = this.getRouter();
        this.getRouter().initialize();

        // this.setModel(models.createDeviceModel(), "device");
        this.setModel(this.getModel("ZPPE002_Product"));
        this.setModel(this.getModel("API_CV_ATTACHMENT_SRV1"));

        var oModel = new JSONModel({
          NoAuthAppv: false,
          NoAuthQty: false,
          NoAuthNote: false,
          NoAuthBatch: false,
          NoAuthQtyChg: false,
          NoAuthNoteChg: false,
          NoAuthBatchChg: false
        });
        this.setModel(oModel, "Auth");
        oRouter.attachRouteMatched(this._onBeforeRouteMatched, this);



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
       

      
      },
      createOdata: function (EntityName, oVal) {
        var that = this;
        console.log(EntityName)
        console.log(oVal)
        return new Promise(function (resolve, reject) {
          that.getModel("ZPPE002_Product").create("/" + EntityName, oVal, {
            success: (oData, response) => {
              console.log(oData)
              resolve(oData);
            },
            error: (oError) => {
              console.log(oError);
              reject(oError);
            },
          });
        });
      },
 
      _onBeforeRouteMatched: function (oEvent) {
        console.log(oEvent)
        var checkAuthen = this.createOdata("AuthAppvSet", {
          NoAuthAppv: false,
        });

        var that = this;
        checkAuthen
          .then(
            function (data) {

              var oModel = new JSONModel(data);
              that.setModel(oModel, "Auth");
              console.log(data)
       
            }.bind(this)
          )
          .catch(function (oError) {
            console.log(oError);
          });

      },


    });
  }
);
