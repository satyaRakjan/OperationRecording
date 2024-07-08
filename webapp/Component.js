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
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  function (UIComponent, Device, models, HashChanger, JSONModel, Filter, FilterOperator) {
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
      init: async function () {
        var MainoModel = new JSONModel();
        this.setModel(MainoModel);
        this._bIsRefresh = false;
        // call the base component's init function
        UIComponent.prototype.init.apply(this, arguments);
        var oRouter = this.getRouter();
       
        this.getRouter().initialize();
       
        // this.setModel(models.createDeviceModel(), "device");
        this.setModel(await this.getModel("ZPPE002_Product"));
        this.setModel(await this.getModel("API_CV_ATTACHMENT_SRV1"));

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

        var oModelStatus = new JSONModel({
          OrderStatus: "REL",
        });
        this.setModel(oModelStatus, "OrderStatus");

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
        // this._handleURLParameters();


      },
      // onAfterRendering: function () {
      //   UIComponent.prototype.onAfterRendering.apply(this, arguments);
      //   console.log(this._bIsRefresh)
      //   if (this._bIsRefresh) {
      //     this._bIsRefresh = false;

      //     var oRouter = this.getRouter();
      //     console.log(oRouter)
      //     var oCurrentRoute = oRouter.getRoute(oRouter.getHashChanger().getHash());
      //     var oArguments = oCurrentRoute._oRouter._oLastMatchedRequest.arguments;

      //     console.log("Current Route Name: " + oCurrentRoute.getName());
      //     console.log("Current Route Parameters: ");
      //     console.log(oArguments);
      //   }
      // },

      // exit: function () {
      //   UIComponent.prototype.exit.apply(this, arguments);

      //   this._bIsRefresh = true;
      // },

      _handleURLParameters: function () {
        var oRouter = this.getRouter();
        var oHashChanger = sap.ui.core.routing.HashChanger.getInstance();
        var sHash = oHashChanger.getHash();
        // var aPattern = oRouter._oRouter._oRoutes[oRouter._oMatchedRoute._sName].pattern;
        // console.log(oRouter._oRouter._oRoutes)

        // var Pattern =
       
        
        // var oCurrentRoute = oRouter.getRoute(sHash);
        // console.log(oRouter._oMatchedRoute._aPattern[0])
        
        // var oParameters = oRouter.getRoute("yourRouteName")._extractParameters(sHash);

        if (sHash) {
          var pattern = oRouter._oMatchedRoute._aPattern[0];
         
          var aHashParts = sHash.split("/");
          var aPatternParts = pattern.split("/");

          var oCombinedData = {};
          for (var i = 0; i < aPatternParts.length; i++) {
              if (aPatternParts[i].startsWith("{") && aPatternParts[i].endsWith("}")) {
                  var sParameterName = aPatternParts[i].slice(1, -1);
                  oCombinedData[sParameterName] = aHashParts[i];
              }
          }
          this._bidingModel(oCombinedData.PO,oCombinedData.Plant)
        
          // var sPattern = oCurrentRoute._oMatchedRoute._aPattern.join("/");
          // console.log(sPattern)
            // this._loadDataWithParameters(oParameters);
        }
      },
      createOdata: function (EntityName, oVal) {
        var that = this;
       
        return new Promise(function (resolve, reject) {
          that.getModel("ZPPE002_Product").create("/" + EntityName, oVal, {
            success: (oData, response) => {
             
              resolve(oData);
            },
            error: (oError) => {
              console.error(oError);
              reject(oError);
            },
          });
        });
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that.getModel("ZPPE002_Product").read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              // var result = { Filter: oFilter, Data: oData };
              resolve(oData);
            },
            error: (oError) => {
              // MessageBox.error(oError);
              console.error(oError);
              reject(oError);
            },
          });
        });
      },

      _onBeforeRouteMatched:  function (oEvent) {
        this._bidingModel(oEvent.getParameter("arguments").PO,oEvent.getParameter("arguments").Plant)
      },
      _bidingModel: async function (sOrder,sPlant) {
        var checkAuthen = this.createOdata("AuthAppvSet", {
          NoAuthAppv: false,
        });

        var that = this;
        checkAuthen
          .then(
            function (data) {

              var oModel = new JSONModel(data);
              that.setModel(oModel, "Auth");
              sap.ui.getCore().setModel(oModel, "Auth");
            

            }.bind(this)
          )
          .catch(function (oError) {
            console.error(oError);
          });


        // var ProductionOrder = sOrder;
        // var Plant = sPlant;
        // if (ProductionOrder) {
        //   var setFilter = [
        //     new Filter("Plant", "EQ", Plant),
        //     new Filter("ProductionOrder", "EQ", ProductionOrder),
        //   ]

        //   var getOdata = await this.fetchOdata(
        //     "ProductionOrderListSet",
        //     setFilter
        //   );

        //   if (getOdata.results.length > 0) {
        //     var oModelStatus = new JSONModel(getOdata.results[0]);
        //     this.setModel(oModelStatus, "OrderStatus");
        //     this.OrderstatusObj = getOdata.results[0];

        //   }
        // }

      }


    });
  }
);
