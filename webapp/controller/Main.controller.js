sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ndc/BarcodeScanner",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/format/DateFormat",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (
    Controller,
    BarcodeScanner,
    JSONModel,
    Fragment,
    Filter,
    FilterOperator,
    DateFormat
  ) {
    "use strict";
    var oDateFormat = DateFormat.getDateTimeInstance({
      pattern: "yyyyMMdd",
      calendarType: "Gregorian",
    });
    return Controller.extend("zppe0021.controller.Main", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // var oMetadata = this.getOwnerComponent()
        //   .getModel("ZPPE002_Product")
        //   .getServiceMetadata();
        // console.log(oMetadata);

        // this.getView().setModel(this._oModel);
        // sap.ui.getCore().setModel(this._oModel, "Odata");
        this.oRouter = this.getOwnerComponent().getRouter();

        // ProductListSet, Plant ,addComponent BTN
        // SlocHelpSet, Werks ,add batch
        // oFilter.push(new Filter("Plant", FilterOperator.EQ, "2001"));
        var oFilter = [];

        // this._oModel.read("/" + "InitDataSet" + "?", {
        //   filters: oFilter,
        //   method: "GET",
        //   success: (oData, respon) => {
        //     console.log(oData);
        //     console.log(respon);
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });

        //post batch
        // var oEntry_item = {};
        // oEntry_item.TransType = "1";
        // oEntry_item.Order = "110000000001";
        // oEntry_item.ItemNo = "1";

        // this._oModel.create("/ZPPE002LogSet", oEntry_item, {
        //   success: function (oData, response) {
        //     console.log("response", response);
        //   },
        //   error: function (oError) {
        //     console.log("oError", oError);
        //   },
        // });

        //    this._oModel.create("/ZPPE002LogSet", oEntry_item, {
        //   success: function (oData, response) {
        //     console.log("response", response);
        //   },
        //   error: function (oError) {
        //     console.log("oError", oError);
        //   },
        // });
        var filterbar = this.fetchOdata(
          "InitDataSet",
          "NAVPLANT,NAVWORKCENTER",
          false
        );
        filterbar
          .then(
            function (data) {
              // console.log(data);
              var copieData = [...data.results];
              // console.log(copieData);
              var ofilterModel = new JSONModel(copieData[0]);
              // this.getView().setModel(this._oModel);
              this.getView().setModel(ofilterModel, "filter");
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
        var oView = this.getView();
        this._PlantDialog = Fragment.load({
          id: this.createId("filterPlant"),
          name: "zppe0021.view.fragment.filterPlant",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._WCDialog = Fragment.load({
          id: this.createId("filterWorkCenter"),
          name: "zppe0021.view.fragment.filterWorkCenter",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },
      fetchOdata: function (EntityName, oExpand, oFilter) {
        var setFilter = [],
          setExpand = {
            $format: "json",
          };
        if (oFilter !== false) {
          setFilter = oFilter;
        }
        if (oExpand !== false) {
          setExpand = {
            $expand: oExpand,
            $format: "json",
          };
        }
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: setFilter,
            method: "GET",
            urlParameters: setExpand,
            success: (oData) => {
              // console.log(oData);
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
      },

      _onValueHelpRequest: function (oEvent, oType) {
        var sInputValue = oEvent.getSource().getValue(),
          PlantValue = this.getView().byId("PlantInput").getValue(),
          oPlant;

        if (oType == "Plant") {
          this._PlantDialog.then(function (oDialog) {
            oDialog
              .getBinding("items")
              .filter([new Filter("Plant", FilterOperator.EQ, sInputValue)]);
            oDialog.open(sInputValue);
          });
        } else if (oType == "WC") {
          if (PlantValue.length > 0) {
            oPlant = PlantValue;
          } else {
            oPlant = "****";
          }
          this._WCDialog.then(function (oDialog) {
            oDialog
              .getBinding("items")
              .filter([new Filter("Plant", FilterOperator.EQ, oPlant)]);

            oDialog.open(sInputValue);
          });
        }
      },

      _onValueHelpSearch: function (oEvent, oType) {
        var sValue = oEvent.getParameter("value"),
          PlantValue = this.getView().byId("PlantInput").getValue();
        var oFilter = [];
        if (oType == "Plant") {
          oFilter.push(new Filter("Plant", FilterOperator.Contains, sValue));
        } else if (oType == "WC") {
          oFilter.push(
            new Filter("Plant", FilterOperator.Contains, PlantValue)
          );
          oFilter.push(
            new Filter("WorkCenter", FilterOperator.Contains, sValue)
          );
        }

        oEvent.getSource().getBinding("items").filter(oFilter);
      },

      _onValueHelpClose: function (oEvent, oType) {
        var oSelectedItem = oEvent.getParameter("selectedItem");
        oEvent.getSource().getBinding("items").filter([]);

        if (!oSelectedItem) {
          return;
        }
        if (oType == "Plant") {
          this.getView().byId("PlantInput").setValue(oSelectedItem.getTitle());
        } else if (oType == "WC") {
          this.getView().byId("WCInput").setValue(oSelectedItem.getTitle());
        }
      },

      onExcutePress: function () {
        var getPlantValue = this.getView().byId("PlantInput").getValue(),
          getWCValue = this.getView().byId("WCInput").getValue(),
          getDateValue = this.getView().byId("Date").getDateValue(),
          formatDate = oDateFormat.format(getDateValue),
          setFilter = [
            new Filter("ScheduledDate", "EQ", formatDate),
            new Filter("Plant", "EQ", getPlantValue),
            new Filter("WorkCenter", "EQ", getWCValue),
          ];

        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          false,
          setFilter
        );
        getOdata
          .then(
            function (data) {
              // var oModel1 = new sap.ui.model.json.JSONModel(oData);

              sap.ui.getCore().setModel(setFilter, "goabalFilter");

              this.oRouter.navTo("RouteListPO", {
                Plant: 2001,
                // Plant: getPlantValue,
              });
            }.bind(this)
          )
          .catch(function (oError) {
            console.log(oError);
            // alert(oError);
          });

        ///sap/opu/odata/sap/ZPPE002_SRV/ProductionOrderListSet?$filter=(ScheduledDate eq '20230613' and Plant eq '2001')&$format=json
        // console.log(this.getView().getModel("ZPPE002_Product"));
        // this.oRouter.navTo("RouteListPO", {
        //   para: "1",
        // });
      },
      onScan: function () {
        BarcodeScanner.scan(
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
