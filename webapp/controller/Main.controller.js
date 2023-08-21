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
        var oModel = new JSONModel({
          filterPlant: [],
          filterWorkCenter: [],
        });
        this.getView().setModel(oModel, "Main");
        // ProductListSet, Plant ,addComponent BTN
        // SlocHelpSet, Werks ,add batch
        // oFilter.push(new Filter("Plant", FilterOperator.EQ, "2001"));
        // var oFilter = [];
        // oFilter.push(new Filter("Plant", FilterOperator.EQ, "2001"));
        // var oFilter = [new Filter("Plant", FilterOperator.EQ, "1001")];
        // oFilter.push(new Filter("Plant", FilterOperator.EQ, "2001"));
        // this._oModel.read("/" + "WorkCenterInitSet" + "?", {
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
        // console.log(this._oModel);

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
        // Promise.all([this.fetchOdata(tableDataSet, filter), this.fetchOdata('LeaveCntDataSet', filterTB), this.fetchOdata(
        // 	'LeaveCntDataSet',
        // 	filterTB2)]).then(that.buildChecklist
        // 	.bind(that),
        // 	that.handleChecklistError.bind(that));
        var getPlant = this.fetchOdata("PlantInitSet", []);
        var getWorkCenter = this.fetchOdata("WorkCenterInitSet", []);
        getPlant
          .then(
            function (data) {
              var copieData = [...data.results];

              oModel.setProperty("/filterPlant", copieData);
              this.getView().getModel("Main").refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getWorkCenter
          .then(
            function (data) {
              var copieData = [...data.results];

              oModel.setProperty("/filterWorkCenter", copieData);
              this.getView().getModel("Main").refresh(true);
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
        console.log(oModel);
      },
      onAfterRendering: function () {
        console.log(this.getView().getModel());
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            urlParameters: {
              $format: "json",
            },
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
              .filter([
                new Filter("Plant", FilterOperator.Contains, sInputValue),
              ]);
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
              .filter([new Filter("Plant", FilterOperator.Contains, oPlant)]);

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
        var getPlantValue = this.getView().byId("PlantInput"),
          getWCValue = this.getView().byId("WCInput"),
          getDateValue = this.getView().byId("Date"),
          arrInput = [getPlantValue, getWCValue, getDateValue],
          formatDate = oDateFormat.format(getDateValue.getDateValue()),
          setFilter = [
            new Filter("ScheduledDate", "EQ", formatDate),
            new Filter("Plant", "EQ", getPlantValue.getValue()),
            new Filter("WorkCenter", "EQ", getWCValue.getValue()),
          ];
        arrInput.forEach(function (object) {
          if (object.getValue && object.getValue() === "") {
            object.setValueState("Error");
          } else {
            object.setValueState("None");
          }
        });

        var allValid = arrInput.every(function (object) {
          return object.getValue() !== "";
        });
        if (allValid == true) {
          var getOdata = this.fetchOdata(
            "ProductionOrderListSet",
            false,
            setFilter
          );
          getOdata
            .then(
              function (data) {
                sap.ui.getCore().setModel(setFilter, "goabalFilter");

                this.oRouter.navTo("RouteListPO", {
                  Plant: 2001,
                });
              }.bind(this)
            )
            .catch(function (oError) {
              console.log(oError);
            });
        }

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
