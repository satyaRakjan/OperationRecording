sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ndc/BarcodeScanner",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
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
    FilterOperator
  ) {
    "use strict";

    return Controller.extend("zppe0021.controller.Main", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
      
        this.oRouter = this.getOwnerComponent().getRouter();
        var filterbar = this.fetchOdata(
          "InitDataSet",
          "NAVPLANT,NAVWORKCENTER"
        );
        filterbar
          .then(
            function (data) {
              var ofilterModel = new JSONModel(data.results[0]);
              console.log(ofilterModel);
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
      fetchOdata: function (EntityName, expand) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            method: "GET",
            urlParameters: {
              $expand: expand,
              $format: "json",
            },
            success: (oData) => {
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
        console.log(this.getView().getModel("ZPPE002_Product"));
        this.oRouter.navTo("RouteListPO", {
          para: "1",
        });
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
