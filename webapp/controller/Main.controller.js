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
        this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          filterPlant: [],
          filterWorkCenter: [],
        });
        this.getView().setModel(oModel, "Main");
        var currentDate = new Date();
        var datePicker = this.getView().byId("Date");
        datePicker.setDateValue(currentDate);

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
        this._oCurrentP13nData = null;
        this._bIsOpen = false;
      },
      _initialData: {
        columns: [
          { visible: true, name: "key1", label: "City" },
          { visible: false, name: "key2", label: "Country" },
          { visible: false, name: "key3", label: "Region" },
        ],
        sort: [
          { sorted: true, name: "key1", label: "City", descending: true },
          { sorted: false, name: "key2", label: "Country", descending: false },
          { sorted: false, name: "key3", label: "Region", descending: false },
        ],
        group: [
          { grouped: true, name: "key1", label: "City" },
          { grouped: false, name: "key2", label: "Country" },
          { grouped: false, name: "key3", label: "Region" },
        ],
        // filters: [
        //   { columnKey: "columnName1", operation: "Contains", value1: "value1" },
        //   { columnKey: "columnName2", operation: "EQ", value1: "value2" },
        // ],
      },
      onClose: function (oEvt) {
        var sReason = oEvt.getParameter("reason");
        MessageToast.show("Dialog close reason: " + sReason);
      },
      onContainerOpen: function (oEvt) {
        var getModel = this.getView().getModel("Main");
        var oView = this.getView();
        // var oFilterPanel = oView.byId("filterPanel");

        // getModel.setProperty("/filterItems", this._initialData.filter);
        // getModel.refresh(true);

        // oFilterPanel.bindFilterItems(this._initialData.filter);
        // oFilterPanel.bindFilterItems("items", {
        //   path: "Main>/filterItems",
        //   factory: function (sId, oContext) {
        //     return new sap.m.P13nFilterItem({
        //       columnKey: oContext.getProperty("columnKey"),
        //       operation: oContext.getProperty("sOperation"),
        //       value1: oContext.getProperty("sValue1"),
        //       value2: oContext.getProperty("sValue2"),
        //       exclude: oContext.getProperty("bExclude"),
        //     });
        //   },
        // });

        var oPopup = oView.byId("p13nPopup");
        if (!this._bIsOpen) {
          this._setInitialData();
          this._bIsOpen = true;
        }

        oPopup.open(oEvt.getSource());
      },
      _setInitialData: function () {
        var oView = this.getView();
        var oSelectionPanel = oView.byId("columnsPanel");
        var oSortPanel = oView.byId("sortPanel");
        var oGroupPanel = oView.byId("groupPanel");
        var oFilterPanel = oView.byId("BasePanel");
        // oFilterPanel.setP13nData(this._initialData.filter);
        oSelectionPanel.setP13nData(this._initialData.columns);
        oSortPanel.setP13nData(this._initialData.sort);
        oGroupPanel.setP13nData(this._initialData.group);
        this._initialData.filters.forEach(function (oFilterData) {
          var oFilterItem = new sap.m.P13nFilterItem(oFilterData);
          oFilterPanel.addFilterItem(oFilterItem);
        });
        // oFilterPanel.bindAggregation("items", {
        //   path: "Main>/filterItems",
        //   template: new sap.m.P13nFilterItem({
        //     key: "{key}",
        //     columnKey: "{columnKey}",
        //     text: "{text}",
        //     tooltip: "{tooltip}",
        //   }),
        // });
        // oFilterPanel.bindFilterItems(this._initialData.filter);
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
            object.setValueStateText(
              "โปรดระบุ " + object.getLabels()[0].getText()
            );
            object.setValueState("Error");
          } else {
            object.setValueState("None");
          }
        });

        var allValid = arrInput.every(function (object) {
          return object.getValue() !== "";
        });
        if (allValid == true) {
          this.getOwnerComponent()
            .getModel("FilterModel")
            .setProperty("/Filter", setFilter, null, true);

          // {Plant}/{WorkCenter}/{Date}
          // sap.ui.getCore().setModel(setFilter, "goabalFilter");
          this.oRouter.navTo("RouteListPO", {
            Plant: getPlantValue.getValue(),
            WorkCenter: getWCValue.getValue(),
            Date: formatDate,
          });
        }

        ///sap/opu/odata/sap/ZPPE002_SRV/ProductionOrderListSet?$filter=(ScheduledDate eq '20230613' and Plant eq '2001')&$format=json
        // console.log(this.getView().getModel("ZPPE002_Product"));
        // this.oRouter.navTo("RouteListPO", {
        //   para: "1",
        // });
      },
      onScanSuccess: function (oEvent) {
        var setPlantValue = this.getView().byId("PlantInput"),
          getWCValue = this.getView().byId("WCInput");
        if (oEvent.getParameter("cancelled")) {
          MessageToast.show("Scan cancelled", { duration: 1000 });
        } else {
          if (oEvent.getParameter("text")) {
            var parts = oEvent.getParameter("text").split("|");
            var resultObject = {
              Plant: parts[0], // The first part is the platform
              WorkCenter: parts[1], // The second part is the workcenter
            };
            setPlantValue.setValue(resultObject.Plant);
            getWCValue.setValue(resultObject.WorkCenter);
            // oScanResultText.setText(oEvent.getParameter("text"));
          } else {
            // oScanResultText.setText('');
          }
        }
      },

      onScanError: function (oEvent) {
        MessageToast.show("Scan failed: " + oEvent, { duration: 1000 });
      },

      onScan: function () {
        var scn = this.getView().byId("sampleBarcodeScannerButton");

        // console.log(BarcodeScanner.getScanAPIInfo());
        // BarcodeScanner.scan(
        //   function (mResult) {
        //     alert(
        //       "We got a barcode\n" +
        //         "Result: " +
        //         mResult.text +
        //         "\n" +
        //         "Format: " +
        //         mResult.format +
        //         "\n" +
        //         "Cancelled: " +
        //         mResult.cancelled
        //     );
        //   },
        //   function (Error) {
        //     alert("Scanning failed: " + Error);
        //   },
        //   function (mParams) {
        //     alert("Value entered: " + mParams.newValue);
        //     //testsetsetset
        //   },
        //   "Enter Product QRCODE",
        //   false,
        //   30,
        //   1,
        //   false
        // );
      },
      onSearch: function (oEvent) {
        var oSmartFilterBar = this.getView().byId("smartFilterBar");
        var oSmartTable = this.getView().byId("LineItemsSmartTable");
        var oFilters = oSmartFilterBar.getFilters();
        // console.log(oFilters[0].aFilters);
        // var getModel = this.getView().getModel("Main");
        var getOdata = this.fetchOdata("BatchHelpSet", false, []);
        var that = this;
        getOdata
          .then(
            function (data) {
              console.log(data);
              // oSmartTable.setEntitySet({ path: "/BatchHelpSet" });
              // that.getView().setModel(that._oModel);
              oSmartTable.fireBeforeRebindTable();
              // getModel.setProperty("/BatchHelpSet", data.results);
              // getModel.refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            console.log(oError);
          });
        console.log(this._oModel);
      },
      onBeforeRebindTable: function (oEvent) {
        var oBindingParams = oEvent.getParameter("bindingParams");

        var oSmartTable = this.getView().byId("LineItemsSmartTable");
        oSmartTable.setModel(this._oModel);

        console.log(oBindingParams);
        // var oBindingParams = oEvent.getParameter("bindingParams");
        // console.log(oBindingParams);
        // if (this.oFilter.length > 0) {
        //   for (const [key, value] of Object.entries(this.oFilter)) {
        //     oEvent.getParameters().bindingParams.filters.push(value);
        //   }

        //   oEvent.oSource.setHeight("700px");
        // }
      },
    });
  }
);
