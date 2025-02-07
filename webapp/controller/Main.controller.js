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
       
        var oModel = new JSONModel({
          filterPlant: [],
          Plant: "",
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
              // copieData = copieData.sort(function (a, b) {
              //   return a.Plant - b.Plant;
              // });
              if(copieData.length > 0){
                copieData = copieData.sort((a, b) => a.Plant.localeCompare(b.Plant));

              }

              oModel.setProperty("/filterPlant", copieData);
              this.getView().getModel("Main").refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            console.error(oError);
            // alert(oError);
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

        getShift
          .then(
            function (data) {
              var noSelect = [
                { Desc: "Select an Option (Not Select)", Shift: "" },
              ];
              var copieData = [...data.results];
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

        this._ShifDialog = Fragment.load({
          id: this.createId("filterShif"),
          name: "zppe0021.view.fragment.filterShift",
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
              // 
              resolve(oData);
            },
            error: (oError) => {
              console.error(oError);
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
              .filter([
                new Filter("Plant", FilterOperator.Contains, oPlant),
                new Filter("WorkCenter", FilterOperator.Contains, sInputValue),
              ]);
            oDialog.open(sInputValue);
          });
        } else if (oType == "Shift") {
          this._ShifDialog.then(function (oDialog) {
            oDialog
              .getBinding("items")
              .filter([
                new Filter("Shift", FilterOperator.Contains, sInputValue),
              ]);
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

          // oFilter = new sap.ui.model.Filter(oFilter, sValue);
        } else if (oType == "WC") {
          oFilter.push(
            new Filter("Plant", FilterOperator.Contains, PlantValue)
          );
          oFilter.push(
            new Filter("WorkCenter", FilterOperator.Contains, sValue)
          );
          // oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oType == "Shift") {
          oFilter.push(new Filter("Shift", FilterOperator.Contains, sValue));

          // oFilter = new sap.ui.model.Filter(oFilter, sValue);
        }
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
        // oEvent.getSource().getBinding("items").filter(oFilter);
      },

      _onValueHelpClose: function (oEvent, oType) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        // var workcenterBox = this.getView().byId("WCInput");
        if (oType == "Plant") {
          if (oSelectedItem && oSelectedItem.length > 0) {
            var setPlant = this.getView().byId("PlantInput");
            oSelectedItem.forEach(function (oItem) {
       
              setPlant.setValue(oItem.getProperty("Plant"));
            });
          }
        } else if (oType == "WC") {
          var setWorkCenter = this.getView().byId("WCInput");
          setWorkCenter.removeAllTokens();
          if (oSelectedItem && oSelectedItem.length > 0) {
            oSelectedItem.forEach(function (oItem) {
      
              setWorkCenter.addToken(
                new sap.m.Token({
                  text: oItem.getProperty("WorkCenter"),
                })
              );
            });
          }
        } else if (oType == "Shift") {
          var setShift = this.getView().byId("Shift");
          setShift.removeAllTokens();
          if (oSelectedItem && oSelectedItem.length > 0) {
            oSelectedItem.forEach(function (oItem) {
              setShift.addToken(
                new sap.m.Token({
                  text: oItem.getProperty("Shift"),
                })
              );
            });
          }
        }
      },

      onExcutePress: function () {
        var getPlantValue = this.getView().byId("PlantInput"),
          getWCValue = this.getView().byId("WCInput"),
          getShiftValue = this.getView().byId("Shift"),
          getDateValue = this.getView().byId("dynamic-range"),
          arrInput = [getPlantValue, getDateValue],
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
          var passWorkCenter, passShift;
          if (getWCValue.getTokens().length == 0) {
            passWorkCenter = "All";
          } else {
            var arrayInput = [];
            getWCValue.getTokens().forEach(function (object) {
              arrayInput.push(object.getText());
            });
            passWorkCenter = arrayInput.join(",");
          }

          if (getShiftValue.getTokens().length == 0) {
            passShift = "All";
          } else {
            var arrayInput = [];
            getShiftValue.getTokens().forEach(function (object) {
              arrayInput.push(object.getText());
            });
            passShift = arrayInput.join(",");
          }

 
          this.oRouter.navTo("RouteListPO", {
            Plant: getPlantValue.getValue(),
            WorkCenter: passWorkCenter,
            Date: dateString,
            Shift: passShift,
          });
        }else{
          // this.oRouter.navTo("RouteListPO", {
          //   Plant: "2001",
          //   WorkCenter: "All",
          //   Date: "20240703",
          //   Shift: "All",
          // });
        }
      },
      onScanSuccess: function (oEvent) {
        var setPlantValue = this.getView().byId("PlantInput"),
          getWCValue = this.getView().byId("WCInput"),
          getShiftValue = this.getView().byId("Shift"),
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
            getWCValue.setTokens([new sap.m.Token({text:resultObject.WorkCenter,key:resultObject.WorkCenter})]);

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
            var dateString, passShift, passWorkCenter;
            if (getAllDate.length > 1) {
              dateString = getAllDate.join("to");
            } else {
              dateString = getAllDate[0];
            }

            if (getWCValue.getTokens().length == 0) {
              passWorkCenter = "All";
            } else {
              var arrayInput = [];
              getWCValue.getTokens().forEach(function (object) {
                arrayInput.push(object.getText());
              });
              passWorkCenter = arrayInput.join(",");
            }
          
            if (getShiftValue.getTokens().length == 0) {
              passShift = "All";
            } else {
              var arrayInput = [];
              getShiftValue.getTokens().forEach(function (object) {
                arrayInput.push(object.getText());
              });
              passShift = arrayInput.join(",");
            }

            this.oRouter.navTo("RouteListPO", {
              Plant: setPlantValue.getValue(),
              WorkCenter: passWorkCenter,
              Date: dateString,
              Shift: passShift,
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
        
        if (oValue.operator !== "DATERANGE" || oValue.operator !== "DATE") {
          var getDate = formatDateInput.calculateDateRanges(new Date());
        }
      },
    });
  }
);
