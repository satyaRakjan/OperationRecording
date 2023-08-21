sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/ui/layout/form/Form",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/m/CustomListItem",
    "sap/ui/core/Fragment",
    "zppe0021/controller/GI/component/GIForm",
    "sap/ui/model/Sorter",
    "sap/m/HBox",
    "sap/m/VBox",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/ui/core/format/DateFormat",
    "sap/m/Column",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Label,
    Text,
    Input,
    Form,
    FormContainer,
    FormElement,
    CustomListItem,
    Fragment,
    GIForm,
    Sorter,
    HBox,
    VBox,
    library,
    Message,
    DateFormat,
    Column
  ) {
    "use strict";
    var MessageType = library.MessageType;
    var oDateFormat = DateFormat.getInstance({
      pattern: "yyyyMMdd",
      style: "medium",
      // calendarType: "Buddhist",
    });
    return BaseController.extend("zppe0021.controller.GI.GIBatch", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          GI: "",
          ComponentList: [],
          ComponentTemp: [],
          messageNoti: [],
        });

        this.getView().setModel(oModel, "GIBatch");
        this.oRouter
          .getRoute("RouteGIBatch")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();
        this._StroageDialog = Fragment.load({
          id: this.createId("filterStroage"),
          name: "zppe0021.view.fragment.filterStorageLocation",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchNoDialog = Fragment.load({
          id: this.createId("filterBatch"),
          name: "zppe0021.view.fragment.filterBatchNo",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._MessageNoti = Fragment.load({
          id: this.createId("MessageNoti"),
          name: "zppe0021.view.fragment.MessageNoti",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchDialog = Fragment.load({
          id: this.createId("BatchDialog"),
          name: "zppe0021.view.fragment.batchDialog",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },
      _onProductMatched: function (oEvent) {
        this._PlantId = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._PassDB = this.getOwnerComponent()
          .getModel("GIModel")
          .getProperty("/component");
        this.haveReqQty =
          parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;

        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "01"),
          new Filter("Material", "EQ", this._PCId),
        ];
        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var oDataCopie = [];

        getOdata
          .then(
            function (data) {
              console.log(data.results);
              var oModel = this.getView().getModel("GIBatch");
              oDataCopie = [...data.results];
              var filteredData;
              filteredData = oDataCopie.filter(function (item) {
                return item.DeleteFlag !== true;
              });
              if (this.haveReqQty === true) {
                filteredData = filteredData.filter(function (item) {
                  return item.BOM === true;
                });
              } else {
                filteredData = filteredData.filter(function (item) {
                  return item.BOM !== true;
                });
              }
              var Order = this._POId,
                Material = this._PCId,
                ComponentTemp = oModel
                  .getProperty("/ComponentTemp")
                  .filter(function (component) {
                    return (
                      component.Order === Order &&
                      component.Material === Material
                    );
                  });
              var addTempToDataCopie = filteredData.concat(ComponentTemp);
              // var newProperties = { Density: 0, QtyObserve: 0, QtyL30: 0 };
              // var newArray = addTempToDataCopie.map((obj) => ({
              //   ...obj,
              //   ...newProperties,
              // }));

              oModel.setProperty("/PO", this._POId);
              oModel.setProperty("/GI", this._PassDB);
              oModel.setProperty("/ComponentList", addTempToDataCopie);

              if (this._PassDB.BatchFlag == true) {
                this.getView().byId("BoxAddBatch").setVisible(true);
              } else {
                this.getView().byId("BoxAddBatch").setVisible(false);
              }
              this._setBidingForm();
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
      },
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msg;
        if (oType === "Post") {
          msg = "โพสต์";
        } else if (oType === "Delete") {
          msg = "ลบ";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData) => {
              console.log(oData);
              resolve({
                msg: new Message({
                  message: "รายการ " + oVal.ItemNo,
                  type: MessageType.Success,
                  description: msg + "สำเร็จ",
                }),
              });
            },
            error: (oError) => {
              console.log(oError);
              reject({
                msg: new Message({
                  message: "รายการ " + oVal.ItemNo,
                  type: MessageType.Error,
                  description: msg + "ไม่สำเร็จ",
                }),
              });
            },
          });
        });
      },

      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GIBatch");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );

        var getFormat = this._setFormatForm(oCell);
        var oDialogModel = new JSONModel(oCell.getObject());

        batchForm.removeAllFormContainers();
        batchForm.addFormContainer(getFormat);

        this._BatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);

            oDialog.open();
          }.bind(this)
        );
      },
      _onSaveButtonPress: function (event) {
        console.log(this.oBatchDialog.getModel());
        this.getView().getModel("GIBatch").refresh(true);
        this.oBatchDialog.close();
      },
      _onCancelButtonPress: function (sEvent) {
        this._refreshView();
        this.oBatchDialog.close();
      },

      _onAddBatch: function () {
        var oModel = this.getView().getModel("GIBatch");
        var aComponentList = oModel.getProperty("/ComponentTemp");
        var getListItem = oModel.getProperty("/ComponentList");
        // this._PassDB.GI
        var newBatch = {
          BOM: "",
          Batch: "",
          DeleteFlag: false,
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
          GI: false,
          ItemNo: this.generateRunningItemNo(getListItem),
          ItemText: "",
          Location: "",
          MRPController: this._PassDB.MRPController,
          MVTType: "",
          Material: this._PCId,
          MeterAfter: "0000000000",
          MeterBefore: "0000000000",
          Mode: "",
          Order: this._POId,
          OrderType: "",
          Plant: this._PlantId,
          PostingDate: "00000000",
          ProdnSup: "",
          Qty: "0.000",
          TransType: "01",
          Unit: this._PassDB.Unit,
          temp: true,
        };
        aComponentList.push(newBatch);

        this._refreshView();
        this._setBidingForm();
      },
      generateRunningItemNo: function (arr) {
        var highestItemNo = 0;
        arr.forEach(function (obj) {
          var itemNo = parseInt(obj.ItemNo, 10);
          if (!isNaN(itemNo) && itemNo > highestItemNo) {
            highestItemNo = itemNo;
          }
        });

        var runningItemNo = (highestItemNo + 1).toString().padStart(5, "0");
        return runningItemNo;
      },
      _oncCancelGI: function () {
        console.log(true);
      },

      _setBidingForm: function () {
        var oTable = this.getView().byId("tableGIBatch");
        oTable.removeAllColumns();
        var getColumns = this.createColumnTable("Column");
        Object.entries(getColumns).forEach(([key, value]) => {
          oTable.addColumn(value);
        });
        var getRows = this.createColumnTable("Row");
        oTable.bindAggregation("items", {
          path: "GIBatch>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: "DetailAndActive",
            detailPress: this._onItemPress.bind(this),
            cells: getRows,
          }),
        });
        // console.log(oTable.getBindingInfo("items").template);
      },
      createColumnTable: function (sType) {
        var MRPController = this._PassDB.MRPController;
        var result = GIForm.findFormName(MRPController);
        var column = [];
        var row = [];
        var setColumn;
        var setRow;
        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([key, val]) => {
            //valueForm, oContext
            // column = this._setColumnBiding(valueForm);
            setColumn = new Column({
              header: new Text({ text: val.label }),
              demandPopin: true,
              popinDisplay: "Inline",
              minScreenWidth: "Tablet",
            });
            if (val.unit == true) {
              if (val.valueID === "Temperature") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>" + val.valueID,
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  unit: "C",
                });
              } else if (val.valueID === "QtyObserve") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    parts: [
                      { path: "GIBatch>MeterBefore" },
                      { path: "GIBatch>MeterAfter" },
                    ],
                    formatter: this.calculateObserve.bind(this),
                  },
                  unit: { path: "GIBatch>Unit" },
                });
              } else if (val.valueID === "QtyL30") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    parts: [
                      { path: "GIBatch>Material" },
                      { path: "GIBatch>Plant" },
                      { path: "GIBatch>Batch" },
                      { path: "GIBatch>MeterBefore" },
                      { path: "GIBatch>MeterAfter" },
                      { path: "GIBatch>Temperature" },
                    ],
                    formatter: this.calculateQtyL30.bind(this),
                  },
                  unit: { path: "GIBatch>Unit" },
                });
              } else {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>" + val.valueID,
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  unit: { path: "GIBatch>Unit" },
                });
              }
            } else {
              if (val.valueID === "Density") {
                setRow = new sap.m.Text({
                  text: {
                    parts: [
                      { path: "GIBatch>Material" },
                      { path: "GIBatch>Plant" },
                      { path: "GIBatch>Batch" },
                    ],
                    formatter: this.findDensity.bind(this),
                  },
                });
              } else {
                setRow = new sap.m.Text({
                  text: {
                    path: "GIBatch>" + val.valueID,
                  },
                });
              }
            }
            column.push(setColumn);
            row.push(setRow);
          });
        });
        if (sType === "Column") {
          return column;
        } else if (sType === "Row") {
          return row;
        }
      },

      calculateObserve: function (Before, After) {
        return parseFloat(Before) - parseFloat(After);
      },
      calculateQtyL30: async function (
        Material,
        Plant,
        Batch,
        Before,
        After,
        Temp
      ) {
        try {
          const QtyL30 = await this.formatFetchOdata(
            Material,
            Plant,
            Batch,
            Before,
            After,
            Temp
          );
          return QtyL30;
        } catch (error) {
          console.error("Error fetching QtyL30:", error);
          return 0;
        }
      },
      findDensity: async function (Material, Plant, Batch) {
        try {
          const density = await this.formatFetchOdata(Material, Plant, Batch);
          return density;
        } catch (error) {
          console.error("Error fetching density:", error);
          return 0;
        }
      },
      formatFetchOdata: async function (
        Material,
        Plant,
        Batch,
        Before,
        After,
        Temp
      ) {
        if (Batch !== "") {
          var getDensity = new Promise((resolve, reject) => {
            var setPath =
              "/GetDensitySet(Material='" +
              Material +
              "',Plant='" +
              Plant +
              "',Batch='" +
              Batch +
              "')";
            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                resolve(oData.Density);
              },
              error: (oError) => {
                reject(0);
              },
            });
          });
          if (typeof Before !== "undefined") {
            var Density = await this.formatFetchOdata(Material, Plant, Batch);
            var VolumeObs = parseFloat(Before) - parseFloat(After);
            var encodedVolumeObs = encodeURIComponent(VolumeObs + "m");
            var encodedTemperature = encodeURIComponent(Temp + "m");
            var encodedDensity = encodeURIComponent(Density + "m");
            var getQtyL30 = new Promise((resolve, reject) => {
              var setPath =
                "/GetLiters30Set(Material='" +
                Material +
                "',Plant='" +
                Plant +
                "',Batch='" +
                Batch +
                "',VolumeObs=" +
                encodedVolumeObs +
                ",Temperature=" +
                encodedTemperature +
                ",Density=" +
                encodedDensity +
                ")";
              console.log(setPath);
              this._oModel.read(setPath, {
                method: "GET",
                success: (oData) => {
                  resolve(oData.QtyL30);
                },
                error: (oError) => {
                  resolve(0);
                },
              });
            });
            return getQtyL30;
          } else {
            return getDensity;
          }
        } else {
          return 0;
        }
      },

      _setFormatForm: function (oContext) {
        var MRPController = this._PassDB.MRPController;
        var result = GIForm.findFormName(MRPController);
        var fElements = [];
        var fContainer, element;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([keyForm, valueForm]) => {
            element = this._detectBidingID(valueForm, oContext);
            FormEML.push(element);
          });
        });
        fContainer = new FormContainer({
          formElements: FormEML,
        });

        return fContainer;
      },
      _detectBidingID: function (oValForm, oContext) {
        var result, oInputHelp;
        var getGI = oContext.getProperty("GI");
        var iIndex = oContext.getPath().split("/").pop();
        console.log(iIndex);
        var setEnable = true;
        if (getGI !== true) {
          setEnable = true;
        }
        // var that = this;
        switch (oValForm.valueID) {
          case "Location":
            oInputHelp = new Input({
              enabled: setEnable,
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/SlocHelpSet",
                template: new sap.ui.core.Item({
                  text: "{StorageLocation}",
                }),
              },
              valueHelpRequest: this.onValueHelpStorage.bind(this),
              value: {
                path: "/Location",
              },
            });

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });
            break;
          case "Batch":
            //oContext.getProperty("Batch");
            oInputHelp = new Input({
              enabled: setEnable,
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/BatchHelpSet",
                template: new sap.ui.core.Item({
                  text: "{Batch}",
                }),
              },
              valueHelpRequest: this.onValueHelpBatchNo.bind(this),
              value: {
                path: "/Batch",
              },
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });

            break;
          case "Qty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/Qty",
                  },
                  enabled: false,
                  editable: true,
                  description: {
                    path: "/Unit",
                  },
                  fieldWidth: "60%",
                }),
              ],
            });

            break;
          case "WithdrawalQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/WithdrawalQty",
                  },
                  enabled: false,
                  editable: false,
                  description: {
                    path: "/Unit",
                  },
                  fieldWidth: "60%",
                }),
              ],
            });

            break;
          case "EntryQty":
            //oContext.getProperty("Qty")
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/Qty",
                  },
                  enabled: setEnable,
                  editable: true,
                  description: {
                    path: "/Unit",
                  },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "ItemText":
            // {/ItemNo}
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: setEnable,
                  value: {
                    path: "/ItemText",
                  },
                  editable: true,
                }),
              ],
            });
            break;
          case "MeterBefore":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: setEnable,
                  value: {
                    path: "/MeterBefore",
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  description: {
                    path: "/Unit",
                  },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "MeterAfter":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: setEnable,
                  value: {
                    path: "/MeterAfter",
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  description: {
                    path: "/Unit",
                  },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "Density":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    parts: [
                      { path: "/Material" },
                      { path: "/Plant" },
                      { path: "/Batch" },
                    ],
                    formatter: this.findDensity.bind(this),
                  },
                  editable: true,
                }),
              ],
            });
            break;
          case "QtyObserve":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    parts: [{ path: "/MeterBefore" }, { path: "/MeterAfter" }],
                    formatter: this.calculateObserve.bind(this),
                  },
                  editable: true,
                  description: {
                    path: "Unit",
                  },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "Temperature":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: "/Temperature",
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  description: "C",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "QtyL30":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      { path: "/Material" },
                      { path: "/Plant" },
                      { path: "/Batch" },
                      { path: "/MeterBefore" },
                      { path: "/MeterAfter" },
                      { path: "/Temperature" },
                    ],
                    formatter: this.calculateQtyL30.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: {
                    path: "/Unit",
                  },
                  fieldWidth: "60%",
                }),
              ],
            });
        }

        return result;
      },
      onChange: function (oEvent) {
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var batchDialogModel = this.oBatchDialog.getModel();
        // var getObj = batchDialogModel.getProperty("/");
        var sNewValue = oEvent.getParameter("value");
        if (getLabelText.includes("Before")) {
          batchDialogModel.setProperty("/MeterBefore", sNewValue);
        } else if (getLabelText.includes("After")) {
          batchDialogModel.setProperty("/MeterAfter", sNewValue);
        } else {
          batchDialogModel.setProperty("/Temperature", sNewValue);
        }
      },
      onValueHelpStorage: function (oEvent) {
        this.setStroageLocate = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        var that = this;
        this._StroageDialog.then(function (oDialog) {
          oDialog
            .getBinding("items")
            .filter([new Filter("Plant", FilterOperator.EQ, that._PlantId)]);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpBatchNo: function (oEvent) {
        var getStroageLoacate =
          oEvent.getSource().oParent.oParent.mAggregations.formElements[0]
            .mAggregations.fields[0];
        var oFilter = [
          new Filter(
            "ProductCode",
            FilterOperator.Contains,
            this._PassDB.ProductCode
          ),
          new Filter("Plant", FilterOperator.Contains, this._PlantId),
        ];
        this.setStroageHelp = getStroageLoacate;
        this.setBatchNo = oEvent.getSource();
        if (getStroageLoacate.getValue() == "") {
        } else {
          oFilter.push(
            new Filter(
              "StorageLocation",
              FilterOperator.Contains,
              getStroageLoacate.getValue()
            )
          );
        }

        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(
            new Filter("StorageLocation", FilterOperator.Contains, sValue)
          );
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },

      _onFilterConfirm: function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");

        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oDailogName == "Stroage") {
          this.setStroageLocate.setValue(
            oSelectedItem[0].getProperty("StorageLocation")
          );
        } else if (oDailogName == "Batch") {
          var getBatchObj = oSelectedItem[0].getObject();
          if (this.setBatchNo.getValue() == "") {
            this.setStroageHelp.setValue(
              oSelectedItem[0].getProperty("StorageLocation")
            );
            this.setBatchNo.setValue(getBatchObj.Batch);
          } else {
            this.setBatchNo.setValue(getBatchObj.Batch);
          }
        }
      },
      _handleEdit: function (oEvent) {
        var GIBatchPage = this.getView().byId("GIBatch"),
          footerState = GIBatchPage.getShowFooter() ? false : true;
        GIBatchPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },
      _handleCancel: function (oEvent) {
        var GIBatchPage = this.getView().byId("GIBatch"),
          footerState = GIBatchPage.getShowFooter() ? false : true;
        GIBatchPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/messageNoti", []);
      },
      _handlePost: function (oEvent) {
        var getList = this.getView().byId("BatchList");
        var aSelectedItems = getList.getSelectedItems();
        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var that = this;
        var message;
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("GIBatch");

          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };
          delete copieObject.temp;
          if (that.haveReqQty === true) {
            copieObject.BOM = true;
          } else {
            copieObject.BOM = false;
          }
          copieObject.PostingDate = oDateFormat.format(new Date());
          console.log(copieObject);
          var result = await that.createOdata(
            "ZPPE002LogSet",
            copieObject,
            "Post"
          );
          message = result.msg;
          getNotis.push(message);
          if (aSelectedItems.length == index + 1) {
            that._handleRefresh(oModel);
          }
        });
        // this._handleEdit();
      },
      _onMessagePopoverPress: function (oEvent) {
        var oSourceControl = oEvent.getSource();

        this._MessageNoti.then(
          function (oMessagePopover) {
            oMessagePopover.openBy(oSourceControl);
          }.bind(this)
        );
      },
      _handleRefresh: function (oModel) {
        this._refreshView();
        this.getView().getModel("GIBatch").refresh(true);
        oModel.setProperty("/ComponentTemp", []);
        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_MessageGI"
        );
        oMessagePopover.setModel(oModel);
      },
      _handleDelete: function (oEvent) {
        var getList = this.getView().byId("BatchList");
        var aSelectedItems = getList.getSelectedItems();
        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("GIBatch");
          var sItemPath = oContext.getObject();
          var copieObject = {
            ...sItemPath,
          };
          if (sItemPath.temp == true) {
            var aItems = oModel.getProperty("/ComponentTemp");
            var iIndexToRemove = aItems.findIndex(function (item) {
              return item === sItemPath;
            });
            if (iIndexToRemove !== -1) {
              aItems.splice(iIndexToRemove, 1);
              oModel.setProperty("/ComponentTemp", aItems);
              oMessage = new Message({
                message: "รายการ " + sItemPath.ItemNo,
                type: MessageType.Success,
                description: "ลบสำเร็จ",
              });
              getNotis.push(oMessage);
            }
          } else {
            copieObject["DeleteFlag"] = true;
            if (copieObject["DeleteFlag"] === true) {
              var result = await that.createOdata(
                "ZPPE002LogSet",
                copieObject,
                "Delete"
              );
              oMessage = result.msg;
              getNotis.push(oMessage);
            }
          }
          // getNotis.push(oMessage);
          if (aSelectedItems.length == index + 1) {
            that._handleRefresh(oModel);
          }
        });
        // this._handleRefresh(oModel);
      },

      _onTableUpate: function (event) {
        var getlistTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getlistTitle.setText("Batch List(" + count + ")");
      },
    });
  }
);
