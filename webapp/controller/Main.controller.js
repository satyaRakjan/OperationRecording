sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ndc/BarcodeScanner",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageToast",
    "zppe0021/baseController/formatDateInput",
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
    DateFormat,
    MessageToast,
    formatDateInput
  ) {
    "use strict";

    return Controller.extend("zppe0021.controller.Main", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        var storename = sap.ushell.Container.getService("UserInfo").getId();
        console.log(storename);
        var oModel = new JSONModel({
          filterPlant: [],
          filterWorkCenter: [],
          filterShift: [],
          User: storename,
        });
        this.getView().setModel(oModel, "Main");
        var currentDate = { operator: "DATE", values: [new Date()] };
        var datePicker = this.getView().byId("dynamic-range");
        datePicker.setValue(currentDate);

        var getPlant = this.fetchOdata("PlantInitSet", [
          new sap.ui.model.Filter("Plant", FilterOperator.NotContains, "QM00"),
          new sap.ui.model.Filter("Plant", FilterOperator.NotContains, "1001"),
        ]);
        var getWorkCenter = this.fetchOdata("WorkCenterInitSet", []);
        var getShift = this.fetchOdata("ShiftHelpSet", []);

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
              console.log(copieData);
              oModel.setProperty("/filterWorkCenter", copieData);
              this.getView().getModel("Main").refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getShift
          .then(
            function (data) {
              var noSelect = [
                { Desc: "Select an Option (Not Select)", Shift: "" },
              ];
              var copieData = noSelect.concat([...data.results]);
              console.log(copieData);
              oModel.setProperty("/filterShift", copieData);
              // this.getView().getModel("Main").refresh(true);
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
          oFilter.push(
            new Filter("Plant", FilterOperator.Contains, sValue)
            // new Filter("Name", FilterOperator.Contains, sValue)
          );

          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oType == "WC") {
          // oFilter.push(
          //   new Filter("Plant", FilterOperator.Contains, PlantValue)
          // );
          oFilter.push(
            new Filter("Plant", FilterOperator.EQ, PlantValue),
            new Filter("WorkCenter", FilterOperator.Contains, sValue)
            // new Filter("Description", FilterOperator.Contains, sValue)
          );
          // oFilter = new sap.ui.model.Filter(oFilter, false);
        }
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
        // oEvent.getSource().getBinding("items").filter(oFilter);
      },

      _onValueHelpClose: function (oEvent, oType) {
        var oSelectedItem = oEvent.getParameter("selectedItem");
        // oEvent.getSource().getBinding("items").filter([]);
        if (oSelectedItem) {
          if (oType == "Plant") {
            this.getView()
              .byId("PlantInput")
              .setValue(oSelectedItem.getTitle());
          } else if (oType == "WC") {
            // console.log(oSelectedItem.getObject());

            this.getView().byId("WCInput").setValue(oSelectedItem.getTitle());
          }
        }
      },

      onExcutePress: function () {
        var getPlantValue = this.getView().byId("PlantInput"),
          getWCValue = this.getView().byId("WCInput"),
          getDateValue = this.getView().byId("dynamic-range"),
          arrInput = [getPlantValue, getWCValue, getDateValue],
          setDateObj = { operator: "", values: [] };

        if (
          getDateValue.getValue().operator == "DATERANGE" ||
          getDateValue.getValue().operator == "DATE"
        ) {
          setDateObj.operator = getDateValue.getValue().operator;
          setDateObj.values = getDateValue.getValue().values;
        } else {
          var getDate = formatDateInput.calculateDateRanges(new Date());
          setDateObj.operator = getDateValue.getValue().operator;
          setDateObj.values = getDate[getDateValue.getValue().operator];
        }
        // getDateValue = this.getView().byId("Date"),
        // getDateValueTo = this.getView().byId("DateTo"),

        // formatDate = oDateFormat.format(getDateValue.getDateValue()),
        // setFilter = [
        //   new Filter("ScheduledDate", "EQ", formatDate),
        //   new Filter("Plant", "EQ", getPlantValue.getValue()),
        //   new Filter("WorkCenter", "EQ", getWCValue.getValue()),
        // ];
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
          var getAllDate = [];
          setDateObj.values.forEach(function (object) {
            var formatDate = formatDateInput.DateFormat(object);
            getAllDate.push(formatDate);
          });
          var dateString;
          if (getAllDate.length > 1) {
            dateString = getAllDate.join("to");
          } else {
            dateString = getAllDate[0];
          }

          // this.getOwnerComponent()
          //   .getModel("FilterModel")
          //   .setProperty("/Filter", setFilter, null, true);
          this.oRouter.navTo("RouteListPO", {
            Plant: getPlantValue.getValue(),
            WorkCenter: getWCValue.getValue(),
            Date: dateString,
          });
        }
      },
      onScanSuccess: function (oEvent) {
        var setPlantValue = this.getView().byId("PlantInput"),
          getWCValue = this.getView().byId("WCInput"),
          getDateValue = this.getView().byId("dynamic-range"),
          setDateObj = { operator: "", values: [] };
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

            if (
              getDateValue.getValue().operator == "DATERANGE" ||
              getDateValue.getValue().operator == "DATE"
            ) {
              setDateObj.operator = getDateValue.getValue().operator;
              setDateObj.values = getDateValue.getValue().values;
            } else {
              var getDate = formatDateInput.calculateDateRanges(new Date());
              setDateObj.operator = getDateValue.getValue().operator;
              setDateObj.values = getDate[getDateValue.getValue().operator];
            }

            var getAllDate = [];
            setDateObj.values.forEach(function (object) {
              var formatDate = formatDateInput.DateFormat(object);
              getAllDate.push(formatDate);
            });
            var dateString;
            if (getAllDate.length > 1) {
              dateString = getAllDate.join("to");
            } else {
              dateString = getAllDate[0];
            }
            this.oRouter.navTo("RouteListPO", {
              Plant: setPlantValue.getValue(),
              WorkCenter: getWCValue.getValue(),
              Date: dateString,
            });
            // oScanResultText.setText(oEvent.getParameter("text"));
          } else {
            // oScanResultText.setText('');
          }
        }
      },
      onScanError: function (oEvent) {
        MessageToast.show("Scan failed: " + oEvent, { duration: 1000 });
      },
      onChange: function (oEvent) {
        var oDynamicDateRange = oEvent.getSource(),
          bValid = oEvent.getParameter("valid"),
          oTableItemsBinding,
          oValue,
          oTable,
          oFilter;
        oValue = oEvent.getParameter("value");
        console.log(oValue);
        if (oValue.operator !== "DATERANGE" || oValue.operator !== "DATE") {
          var getDate = formatDateInput.calculateDateRanges(new Date());
        }
      },
    });
  }
);
