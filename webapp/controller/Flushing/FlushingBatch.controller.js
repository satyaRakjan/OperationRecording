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
    "zppe0021/controller/Flushing/component/FlushingForm",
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
    FlushingForm,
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
    return BaseController.extend("zppe0021.controller.Flushing.FlushingBatch", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          Flushing: "",
          ComponentList: [],
          ComponentTemp: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
        });

        this.getView().setModel(oModel, "FlushingBatch");
        this.oRouter
          .getRoute("RouteFlushingBatch")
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
          .getModel("ObjModel")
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
          new Filter("TransType", "EQ", "03"),
          new Filter("Material", "EQ", this._PCId),
        ];
        var filterHelpBatch = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
        ];
        var oModel = this.getView().getModel("FlushingBatch");
        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getStorageList = this.fetchOdata("SlocHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterHelpBatch);

        // var setPath =
        //   "/GetSizeSet(Material='" +
        //   "R000000001" +
        //   "',Plant='" +
        //   "2001" +
        //   "',Batch='" +
        //   "2023071201" +
        //   "',StorageLocation='" +
        //   "T101" +
        //   "')";

        // this._oModel.read(setPath, {
        //   method: "GET",
        //   success: (oData) => {
        //     console.log(oData);
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });

        getStorageList
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              oModel.setProperty("/StorageList", oDataCopie);
              var TableFilterStroage = Fragment.byId(
                this.createId("filterStroage"),
                "StorageLocationDialog"
              );

              TableFilterStroage.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getBatchHelpList
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              oModel.setProperty("/BatchHelpList", oDataCopie);
              var TableFilterBatch = Fragment.byId(
                this.createId("filterBatch"),
                "BatchNoDialog"
              );

              TableFilterBatch.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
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
              var addTempToDataCopie = oDataCopie.concat(ComponentTemp);
              oModel.setProperty("/PO", this._POId);
              oModel.setProperty("/Flushing", this._PassDB);
              oModel.setProperty("/ComponentList", addTempToDataCopie);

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
        var msgList = [];
        var msg;
        if (oType === "Post") {
          msg = "โพสต์";
        } else if (oType === "Delete") {
          msg = "ลบ";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {
              oData.ItemSet.results.forEach((item) => {
                var message = {
                  title: "รายการ: " + item.ItemNo,
                  subtitle: "",
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description: "รายการ: " + item.ItemNo + " " + msg + "สำเร็จ",
                };

                msgList.push(message);
              });
              resolve(msgList);
            },
            error: (oError) => {
              console.log(oError);
              reject(
                new Message({
                  message: "Error ",
                  type: MessageType.Error,
                  description: msg + "ไม่สำเร็จ",
                })
              );
            },
          });
        });
      },

      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("FlushingBatch");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        // var oFormContainer2 = new FormContainer({
        //   title: "test",
        //   formElements: [
        //     new FormElement({
        //       label: new Label({
        //         text: "test",
        //       }),
        //       fields: [
        //         new Input({
        //           enabled: true,
        //           value: "test",
        //           editable: true,
        //         }),
        //       ],
        //     }),
        //   ],
        // });

        var getFormat = this._setFormatForm(oCell);

        var oDialogModel = new JSONModel(oCell.getObject());
        // fContainer = new FormContainer({
        //   formElements: FormEML,
        // });
        batchForm.removeAllFormContainers();

        batchForm.addFormContainer(getFormat);

        // batchForm.addFormContainer(oFormContainer2);
        this._BatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);

            oDialog.open();
          }.bind(this)
        );
      },
      _onSaveButtonPress: function (event) {
        this.getView().getModel("FlushingBatch").refresh(true);
        this.oBatchDialog.close();
      },
      _onCancelButtonPress: function (sEvent) {
        this._refreshView();
        this.oBatchDialog.close();
      },

      _onAddBatch: function () {
        var oModel = this.getView().getModel("FlushingBatch");
        var aComponentList = oModel.getProperty("/ComponentTemp");
        var getListItem = oModel.getProperty("/ComponentList");
        var newBatch = {
          Batch: "",
          DeleteFlag: false,
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
          ItemNo: this.generateRunningItemNo(getListItem),
          ItemText: "",
          Location: "",
          Material: this._PCId,
          // ProductName: this._PassDB.ProductName,
          Order: this._POId,
          Plant: this._PlantId,
          PostingDate: "00000000",
          Qty: "0.000",
          TransType: "03",
          Unit: this._PassDB.Unit,
          temp: true,
        };
        aComponentList.push(newBatch);
        console.log(newBatch);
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
        var oTable = this.getView().byId("tableFlushingBatch");
        oTable.removeAllColumns();
        var getColumns = this.createColumnTable("Column");
        Object.entries(getColumns).forEach(([key, value]) => {
          oTable.addColumn(value);
        });
        var getRows = this.createColumnTable("Row");
        oTable.bindAggregation("items", {
          path: "FlushingBatch>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: "DetailAndActive",
            detailPress: this._onItemPress.bind(this),
            cells: getRows,
          }),
        });
        var oBinding = oTable.getBinding("items");
        var oSorter = new Sorter("ItemNo", false);

        var getFilter = [new Filter("DeleteFlag", "NE", true)];

        oBinding.filter(getFilter);
        oBinding.sort(oSorter);
      },
      createColumnTable: function (sType) {
        // var MRPController = this._PassDB.MRPController;
        var result = FlushingForm.findFormName();
        var column = [];
        var row = [];
        var setColumn;
        var setRow;
        Object.entries(result).forEach(([key, val]) => {
          setColumn = new Column({
            header: new Text({ text: val.label }),
            demandPopin: true,
            popinDisplay: "Inline",
            minScreenWidth: "Tablet",
          });

          if (val.unit == true) {
            setRow = new sap.m.ObjectNumber({
              number: {
                path: "FlushingBatch>" + val.valueID,
                formatter: function (sValue) {
                  return parseFloat(sValue);
                },
              },
              unit: { path: "FlushingBatch>Unit" },
            });
          } else {
            if (val.valueID === "Material") {
              setRow = new sap.m.Text({
                text: { path: "FlushingBatch>Material" },
              });
            } else {
              setRow = new sap.m.Text({
                text: {
                  path: "FlushingBatch>" + val.valueID,
                },
              });
            }
          }
          column.push(setColumn);
          row.push(setRow);
        });
        if (sType === "Column") {
          return column;
        } else if (sType === "Row") {
          return row;
        }
      },

      _setFormatForm: function (oContext) {
        var result = FlushingForm.findFormName();
        var element, fContainer;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext);
          FormEML.push(element);
        });

        fContainer = new FormContainer({
          formElements: FormEML,
        });
        return fContainer;
      },
      _detectBidingID: function (oValForm, oContext) {
        var result, oInputHelp;

        // var that = this;
        switch (oValForm.valueID) {
          case "Location":
            oInputHelp = new Input({
              enabled: true,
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
              enabled: true,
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
                  // liveChange: this.onChange.bind(this),
                  type: "Number",
                  enabled: true,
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
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: "/ItemText",
                  },
                  editable: true,
                }),
              ],
            });
            break;
        }

        return result;
      },

      onValueHelpStorage: function (oEvent) {
        this.setStroageLocate = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        // var that = this;
        this._StroageDialog.then(function (oDialog) {
          // oDialog
          //   .getBinding("items")
          //   .filter([new Filter("Plant", FilterOperator.EQ, that._PlantId)]);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpBatchNo: function (oEvent) {
        var getStroageLoacate =
          oEvent.getSource().oParent.oParent.mAggregations.formElements[0]
            .mAggregations.fields[0];

        // console.log(this._PassDB.ProductCode);
        var oFilter = [];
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
      },
      _handleCancel: function (oEvent) {
        var GIBatchPage = this.getView().byId("GIBatch"),
          footerState = GIBatchPage.getShowFooter() ? false : true;
        GIBatchPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/messageNoti", []);
      },
      _handlePost: async function (oEvent) {
        var getList = this.getView().byId("tableFlushingBatch");
        var aSelectedItems = getList.getSelectedItems();

        var oModel = this.getView().getModel("FlushingBatch");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        var postlist = [];
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          // oSelectedItem.getCells()

          var oContext = oSelectedItem.getBindingContext("FlushingBatch");
          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };
          delete copieObject.temp;
          delete copieObject.ItemSet;
          delete copieObject.__metadata;

          if (oSelectedObject.temp === true) {
            const indexTemp = ComponentTemp.findIndex(
              (item) => item.ItemNo === oSelectedObject.ItemNo
            );
            ComponentTemp.splice(indexTemp, 1);
          }

          copieObject.PostingDate = oDateFormat.format(new Date());
          console.log(copieObject);
          postlist.push(copieObject);
        });
        var result = await that.createOdata(
          "ZPPE002LogSet",
          { ItemSet: postlist },
          "Post"
        );
        if (postlist.length > 0) {
          // console.log(result);
          result.forEach((msg, index) => {
            getNotis.push(msg);
            if (aSelectedItems.length == index + 1) {
              that._handleRefresh(oModel);
            }
          });
        }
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
        oModel.refresh(true);

        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_MessageGI"
        );
        oMessagePopover.setModel(oModel);
      },
      _handleDelete: async function (oEvent) {
        var getList = this.getView().byId("tableFlushingBatch");
        var aSelectedItems = getList.getSelectedItems();
        var oModel = this.getView().getModel("FlushingBatch");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var delList = [];
        aSelectedItems.forEach(function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("FlushingBatch");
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
              oMessage = {
                title: "รายการ: " + sItemPath.ItemNo,
                subtitle: "",
                type: MessageType.Success,
                message: "ลบสำเร็จ",
                description: "รายการ: " + sItemPath.ItemNo + "ลบสำเร็จ",
              };

              getNotis.push(oMessage);
            }
          } else {
            copieObject["DeleteFlag"] = true;
            delete copieObject.ItemSet;
            delete copieObject.__metadata;

            if (copieObject["DeleteFlag"] === true) {
              delList.push(copieObject);
            }
          }
        });

        if (delList.length > 0) {
          var result = await that.createOdata(
            "ZPPE002LogSet",
            { ItemSet: delList },
            "Delete"
          );
          // console.log(result);
          result.forEach((msg, index) => {
            getNotis.push(msg);
            if (aSelectedItems.length == index + 1) {
              console.log(msg);
              that._handleRefresh(oModel);
            }
          });
        } else {
          that._handleRefresh(oModel);
        }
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
