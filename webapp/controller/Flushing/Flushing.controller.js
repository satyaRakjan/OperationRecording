sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/message/Message",
    "sap/ui/core/library",
    "zppe0021/controller/Flushing/component/FlushingForm",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/ui/layout/form/Form",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/ui/model/Sorter",
    "zppe0021/baseController/formatDateInput",
    "sap/m/GroupHeaderListItem",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Fragment,
    MessageBox,
    Message,
    library,
    FlushingForm,
    Label,
    Text,
    Input,
    Form,
    FormContainer,
    FormElement,
    Sorter,
    formatDateInput,
    GroupHeaderListItem
  ) {
    "use strict";

    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.Flushing.Flushing", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
        });
        this.getView().setModel(oModel, "Flushing");
        this.oRouter
          .getRoute("RouteFlushing")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();

        this._MessageNoti = Fragment.load({
          id: this.createId("MessageNoti"),
          name: "zppe0021.view.fragment.MessageNoti",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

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

        this._ProductCodeDialog = Fragment.load({
          id: this.createId("ProductCode"),
          name: "zppe0021.view.fragment.filterProductCode",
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

        this._addBatchDialog = Fragment.load({
          id: this.createId("addBatchDialog"),
          name: "zppe0021.view.fragment.batchDialogFlushing",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._PostDateDialog = Fragment.load({
          id: this.createId("PostingDateDialog"),
          name: "zppe0021.view.fragment.PostingDate",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this.mGroupFunctions = {
          Batch: function (oContext) {
            var name = oContext.getProperty("Batch");
            return {
              key: name,
              text: name,
            };
          },
        };
        // this._addBatchDialog = Fragment.load({
        //   id: this.createId("addBatchDialog"),
        //   name: "zppe0021.view.fragment.addBatch",
        //   controller: this,
        // }).then(function (oDialog) {
        //   oView.addDependent(oDialog);
        //   return oDialog;
        // });
      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

        this._onClearMsg();
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableFlushing");
        this.getTable.setBusy(true);
        var oModel = this.getView().getModel("Flushing");
        // oModel.setProperty("/ComponentTemp", []);
        // var oFilter = [new Filter("ProductionOrder", "EQ", this._POId)];

        var filterPlant = [new Filter("Plant", "EQ", this._Plant)];
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "03"),
        ];

        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getStorageList = this.fetchOdata("SlocHelpSet", filterPlant);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterPlant);
        var getProductList = this.fetchOdata("ProductListSet", filterPlant);

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
              this.getTable.setBusy(false);
              var Order = this._POId,
                ComponentTemp = oModel
                  .getProperty("/ComponentTemp")
                  .filter(function (component) {
                    return component.Order === Order;
                  });
              var addTempToDataCopie = oDataCopie.concat([...ComponentTemp]);

              oModel.setProperty("/PO", this._POId);
              oModel.setProperty("/ComponentList", addTempToDataCopie);
              this.refreshTable(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
          });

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
            MessageBox.error(oError);
            console.error(oError);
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
            MessageBox.error(oError);
            console.error(oError);
          });

        getProductList
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
              oModel.setProperty("/ProductCodeList", oDataCopie);
              var TableFilterProduct = Fragment.byId(
                this.createId("ProductCode"),
                "ProductCodeDialog"
              );

              TableFilterProduct.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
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
              MessageBox.error(oError);
              console.error(oError);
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
                  title: "Material: " + item.Material,
                  subtitle: "รายการ: " + item.ItemNo,
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description:
                    "Material: " +
                    item.Material +
                    " รายการ :" +
                    item.ItemNo +
                    " " +
                    msg +
                    "สำเร็จ",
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
      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },
      refreshTable: function (oModel) {
        oModel.refresh(true);
        var tableFlushing = this.getView().byId("tableFlushing");
        var oBinding = tableFlushing.getBinding("items");
        var oSorter = [
          new Sorter({
            path: "RefItem",
            descending: false,
            group: this.getGroup,
          }),
          new Sorter("temp", false),
          // new Sorter("Material", false),
          new Sorter("itemNo", false),
        ];
        var getFilter = [new Filter("DeleteFlag", "NE", true)];
        // sorter: { path: 'Material', descending: false, group: '.getGroup'}

        oBinding.filter(getFilter).sort(oSorter);

        // oBinding;
      },
      getGroup: function (oContext) {
        var sKey = oContext.getProperty("RefItem");
        // return sKey;
        return {
          key: sKey,
          title: sKey,
        };
      },
      getGroupHeader: function (oGroup) {
        console.log(oGroup);

        return new GroupHeaderListItem({
          title: "RefItem: " + oGroup.key,
          upperCase: false,
          // Text: oGroup.key,
          // key: oGroup.key,
        });
      },

      highlightFormatter: function (sGI, sTemp) {
        if (sTemp == true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI == true) {
            return sap.ui.core.MessageType.Success;
          } else {
            return sap.ui.core.MessageType.Warning;
          }
        }
      },
      fommatterScreenType: function (sVal) {
        // console.log(sVal);
        var result;
        if (sVal === "04") {
          result = "Mass Flow Meter";
        } else if (sVal === "02") {
          result = "Net Qty";
        }
        return result;
      },
      statusFormatter: function (sGI, sTemp) {
        if (sTemp == true) {
          return "New";
        } else {
          if (sGI == true) {
            return "Approved";
          } else {
            return "Pending";
          }
        }
      },
      FormatCostCenter: function (sVal) {
        // console.log(sVal);
        var result = sVal.replace(/^0+/, "");
        return result;
      },
      _handleAdd: function (oEvent) {
        var newBatch = {
          Batch: "",
          BatchFlag: false,
          DeleteFlag: false,
          DocDate: this._PassDB.ScheduledDate,
          ItemNo: "",
          ItemText: "",
          Location: "",
          Material: "",
          InOut: false,
          MRPController: "",
          Order: this._POId,
          Plant: this._Plant,
          PostingDate: "00000000",
          Qty: "0.000",
          TransType: "03",
          Unit: "L",
          ProdnSup: "",
          MatGrp: "",
          OrderType: this._PassDB.OrderType,
          temp: true,
        };
        // var batchForm = Fragment.byId(
        //   this.createId("addBatchDialog"),
        //   "addBatchForm"
        // );

        // var getFormat = this._setFormatForm(newBatch, "addNew");
        var oDialogModel = new JSONModel({
          listItem: [],
          InOut: false,
        });
        // batchForm.removeAllFormContainers();
        // batchForm.addFormContainer(getFormat);
        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;

            oDialog.setModel(oDialogModel, "dialog");

            // this._UpdateTable(0, newBatch);
            oDialog.open();
          }.bind(this)
        );
      },
      _AddMoreInOut: function (oEvent) {
        console.log(this._PassDB);
        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            var getDialogModel = oDialog.getModel("dialog");

            var newBatch = {
              Batch: "",
              BatchFlag: false,
              DeleteFlag: false,
              DocDate: this._PassDB.ScheduledDate,
              ItemNo: "",
              ItemText: "",
              Location: "",
              Material: "",
              InOut: false,
              MRPController: "",
              Order: this._POId,
              Plant: this._Plant,
              PostingDate: "00000000",
              Qty: "0.000",
              MeterBefore: 0,
              MeterAfter: 0,
              Actual: 0,
              TransType: "03",
              Unit: "L",
              ProdnSup: "",
              MatGrp: "",
              OrderType: this._PassDB.OrderType,
              RefItem: "",
              temp: true,
            };
            getDialogModel.getProperty("/listItem").push(newBatch);
            getDialogModel.refresh(true);
            // console.log(getDialogModel);
            // oDialog.setModel(oDialogModel, "dialog");
            // oDialog.open();
            this._UpdateTable(
              getDialogModel.getProperty("/listItem").length - 1,
              newBatch
            );
          }.bind(this)
        );
        console.log(true);
      },
      _UpdateTable: function (sIndex, sObj) {
        var batchList = Fragment.byId(
          this.createId("addBatchDialog"),
          "ListDialog"
        );

        var batchInOut = Fragment.byId(
          this.createId("addBatchDialog"),
          "InOut"
        );

        var batchScreen = Fragment.byId(
          this.createId("addBatchDialog"),
          "ScreenType"
        );
        sObj.InOut = batchInOut.getState();
        if (sObj.InOut == false) {
          sObj.ScreenType = batchScreen.getSelectedKey();
          if (sObj.ScreenType === "04") {
            sObj.Unit = "KG";
          }
        }
        var getFormat = this._setFormatForm(
          sObj,
          "addNew",
          batchInOut.getState(),
          batchScreen.getSelectedKey()
        );

        var responsiveGridLayout = new sap.ui.layout.form.ResponsiveGridLayout({
          labelSpanXL: 3,
          labelSpanL: 3,
          labelSpanM: 3,
          labelSpanS: 12,
          adjustLabelSpan: false,
          emptySpanXL: 4,
          emptySpanL: 4,
          emptySpanM: 4,
          emptySpanS: 0,
          columnsXL: 1,
          columnsL: 1,
          columnsM: 1,
          singleContainerFullSize: false,
        });

        var batchForm = new sap.ui.layout.form.Form({
          layout: responsiveGridLayout,
        });
        batchForm.addFormContainer(getFormat);
        console.log(batchForm);
        var iIndex = sIndex;
        batchList.getItems()[iIndex].addContent(batchForm);
        // console.log(oListItem);
      },
      _onSwitchChange: function (oEvent) {
        var getState = oEvent.getParameters("state");
        var getDialogModel = this.oBatchDialog.getModel("dialog");
        getDialogModel.setProperty("/InOut", getState.state);
        // getDialogModel.refresh(true);
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Flushing");
        console.log(oCell.getObject());
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        var getApprove = oCell.getProperty("GI");
        if (getApprove == true) {
          MessageBox.warning(
            "รายการนี้มีการนำไปออกเอกสารแล้วไม่สารมารถแก้ไขได้ ต้องทำกากร Cancel ก่อน"
          );
        } else {
          var getFormat = this._setFormatForm(
            oCell,
            "Edit",
            oCell.getProperty("InOut"),
            oCell.getProperty("ScreenType")
          );
          var oDialogModel = new JSONModel({ ...oCell.getObject() });
          batchForm.removeAllFormContainers();

          batchForm.addFormContainer(getFormat);

          this._BatchDialog.then(
            function (oDialog) {
              this.oBatchDialog = oDialog;
              oDialog.setModel(oDialogModel);
              oDialog.setModel(oCell.sPath, "Path");
              oDialog.open();
            }.bind(this)
          );
        }

        // this.getOwnerComponent()
        //   .getModel("ObjModel")
        //   .setProperty("/component", oCell.getObject(), null, true);
        // this.oRouter.navTo("RouteFlushingBatch", {
        //   Plant: this._Plant,
        //   PO: this._POId,
        //   PC: ProductCode,
        //   // StroLo: StorageLocation,
        // });
      },
      _onSaveBatchchange: function (event) {
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        this._checkValidate(batchForm, "Edit");
      },
      _onAddNewBatch: function (oEvent) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "ListDialog"
        );
        this._checkValidate(AddbatchForm, "addNew");
      },
      _checkValidate: function (sForm, sType) {
        //dialog
        var addBatchModel, BatchObj, getContent;
        var oModel = this.getView().getModel("Flushing");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var checkValidate = [];
        if (sType === "addNew") {
          addBatchModel = this.oBatchDialog.getModel("dialog");
          BatchObj = addBatchModel.getProperty("/listItem");
        } else {
          addBatchModel = this.oBatchDialog.getModel();
          BatchObj = [addBatchModel.getObject("/")];
        }

        Object.entries(BatchObj).forEach(([key, val], index) => {
          if (sType === "addNew") {
            getContent = sForm.getItems()[index].getContent()[0];
          } else {
            getContent = sForm;
          }
          console.log(getContent);
          if (val.BatchFlag == true) {
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 3),
                "string",
                val.BatchNo,
                "Batch No."
              )
            );
          }

          checkValidate.push(
            this._returnValidate(
              this._FormElement(getContent, 0, 1).getAggregation("items")[0],
              "string",
              val.Material,
              "Material"
            )
          );

          checkValidate.push(
            this._returnValidate(
              this._FormElement(getContent, 0, 2),
              "string",
              val.Location,
              "Storage Location"
            )
          );

          if (val.ScreenType === "04") {
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 4),
                "number",
                val.MeterBefore,
                "Before Used"
              )
            );

            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 5),
                "number",
                val.MeterAfter,
                "After Used"
              )
            );

            if (val.MeterBefore <= val.MeterAfter) {
              this._FormElement(getContent, 0, 4).setValueState("Error");
              this._FormElement(getContent, 0, 4).setValueStateText(
                "Before Used ต้องมากกว่า  After Used"
              );
              checkValidate.push(false);
            } else {
              this._FormElement(getContent, 0, 4).setValueState("None");
              checkValidate.push(true);
            }

            if (BatchObj.MeterAfter >= BatchObj.MeterBefore) {
              this._FormElement(getContent, 0, 5).setValueState("Error");
              this._FormElement(getContent, 0, 5).setValueStateText(
                "After Used ต้องน้อยกว่า Before Used "
              );
              checkValidate.push(false);
            } else {
              this._FormElement(getContent, 0, 5).setValueState("None");
              checkValidate.push(true);
            }
          } else {
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 4),
                "string",
                val.Qty,
                "Withdrawal Qty"
              )
            );
          }
        });

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            var oModel = this.getView().getModel("Flushing");
            // BatchObj[0].RefItem =
            //   BatchObj[0].Material + "|" + BatchObj[0].ItemNo;
            oModel.setProperty(getPath, BatchObj[0]);
          } else if (sType === "addNew") {
            var setItemRef = BatchObj[0].Material + "|" + BatchObj[0].ItemNo;
            Object.entries(BatchObj).forEach(([key, val]) => {
              val.RefItem = setItemRef;
              ComponentList.push(val);
              ComponentTemp.push(val);
            });
          }

          oModel.refresh(true);
          this.oBatchDialog.close();
        }
      },
      _returnValidate: function (sElment, sType, sVal, sText) {
        var result;

        if (sType === "string") {
          if (sVal !== "") {
            sElment.setValueState("None");
            result = true;
          } else {
            sElment.setValueState("Error");
            sElment.setValueStateText("โปรดระบุ " + sText);
            result = false;
          }
        } else if (sType === "number") {
          if (isNaN(sVal) || sVal === 0) {
            sElment.setValueState("Error");
            sElment.setValueStateText("โปรดระบุ " + sText);
            result = false;
          } else {
            sElment.setValueState("None");
            result = true;
          }
        }

        return result;
      },
      _FormElement: function (SForm, sIndex1, sIndex2) {
        // console.log(batchForm.getAggregation("formContainers"));
        var feildElement = SForm.getAggregation("formContainers")
          [sIndex1].getAggregation("formElements")
          [sIndex2].getAggregation("fields")[0];
        return feildElement;
      },

      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },
      _handleEdit: function (oEvent) {
        var FlushingPage = this.getView().byId("Flushing"),
          footerState = FlushingPage.getShowFooter() ? false : true;
        FlushingPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },
      _onCancel: function (oEvent) {
        var FlushingPage = this.getView().byId("Flushing"),
          TableFlushing = this.getView().byId("tableFlushing");
        FlushingPage.setShowFooter(false);
        TableFlushing.setMode("None");
      },

      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setText("Components(" + count + ")");
      },
      _onHelpRequest: function (oEvent, oDailogName) {
        var sInputValue = oEvent.getSource().getValue();
        if (oDailogName == "Code") {
          this._ProductCodeDialog.then(function (oDialog) {
            oDialog.open(sInputValue);
          });
        }
      },

      onValueHelpBatchNo: function (oEvent, sType) {
        var oFilter = [];
        if (sType === "addNew") {
          this.HelpAddNew = oEvent
            .getSource()
            .getParent()
            .getBindingContext("dialog");

          oFilter = [
            new Filter(
              "StorageLocation",
              FilterOperator.Contains,
              this.HelpAddNew.getProperty(this.HelpAddNew.sPath + "/Location")
            ),
            new Filter(
              "ProductCode",
              FilterOperator.Contains,
              this.HelpAddNew.getProperty(this.HelpAddNew.sPath + "/Material")
            ),
          ];
        } else {
          this.HelpPOCode = "";
          var batchDialogModel = this.oBatchDialog.getModel();
          oFilter = [
            new Filter(
              "StorageLocation",
              FilterOperator.Contains,
              batchDialogModel.getProperty("/Location")
            ),
            new Filter(
              "ProductCode",
              FilterOperator.Contains,
              batchDialogModel.getProperty("/Material")
            ),
          ];
        }

        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpStorage: function (oEvent, sType) {
        console.log(sType);
        if (sType === "addNew") {
          this.HelpAddNew = oEvent
            .getSource()
            .getParent()
            .getBindingContext("dialog");
        } else {
          this.HelpPOCode = "";
        }

        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      onValueHelpProductCode: function (oEvent, sType) {
        console.log(sType);
        if (sType === "addNew") {
          this.HelpAddNew = oEvent
            .getSource()
            .getParent()
            .getBindingContext("dialog");
        } else {
          this.HelpPOCode = "";
        }

        // this.setProductCode = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        this._ProductCodeDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(
            new Filter("StorageLocation", FilterOperator.Contains, sValue),
            new Filter("Description", FilterOperator.Contains, sValue)
          );
          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
        } else if (oDailogName == "Code") {
          oFilter.push(
            new Filter("ProductCode", FilterOperator.Contains, sValue),
            new Filter("ProductDesc", FilterOperator.Contains, sValue)
          );
          oFilter = new sap.ui.model.Filter(oFilter, false);
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },

      _onFilterConfirm: function (oEvent, oDailogName) {
        console.log(this.HelpAddNew.getObject());
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
        }

        var getObj = oSelectedItem[0].getObject();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oDailogName == "Stroage") {
          if (this.HelpAddNew !== "") {
            var helpModel = this.HelpAddNew.getModel("");
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/Location",
              getObj.StorageLocation
            );
          } else {
            batchDialogModel.setProperty("/Location", getObj.StorageLocation);
          }
          // this.setStroageLocate.setValue(
          //   oSelectedItem[0].getProperty("StorageLocation")
          // );
        } else if (oDailogName == "Batch") {
          if (this.HelpAddNew !== "") {
            var helpModel = this.HelpAddNew.getModel("");
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/Batch",
              getObj.Batch
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/Location",
              getObj.StorageLocation
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/Material",
              getObj.ProductCode
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/ItemNo",
              this.generateRunningItemNo(getObj.ProductCode)
            );

            var oModel = this.getView().getModel("Flushing");
            var productCodeList = oModel.getProperty("/ProductCodeList");
            var filteredProducts = productCodeList.find(
              (product) => product.ProductCode === getObj.ProductCode
            );

            helpModel.setProperty(
              this.HelpAddNew.sPath + "/MRPController",
              filteredProducts.MRPController
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/ProdnSup",
              filteredProducts.ProdnSup
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/MatGrp",
              filteredProducts.MatGrp
            );
          } else {
            batchDialogModel.setProperty("/Batch", getObj.Batch);
            batchDialogModel.setProperty("/Location", getObj.StorageLocation);
            batchDialogModel.setProperty("/Material", getObj.ProductCode);
            if (batchDialogModel.getProperty("/temp") == true) {
              batchDialogModel.setProperty(
                "/ItemNo",
                this.generateRunningItemNo(getObj.ProductCode)
              );
            }

            var oModel = this.getView().getModel("Flushing");
            var productCodeList = oModel.getProperty("/ProductCodeList");
            var filteredProducts = productCodeList.find(
              (product) => product.ProductCode === getObj.ProductCode
            );
            batchDialogModel.setProperty(
              "/ProdnSup",
              filteredProducts.ProdnSup
            );
            batchDialogModel.setProperty(
              "/MRPController",
              filteredProducts.MRPController
            );
            batchDialogModel.setProperty("/MatGrp", filteredProducts.MatGrp);
          }
        } else if (oDailogName == "Code") {
          if (this.HelpAddNew !== "") {
            var helpModel = this.HelpAddNew.getModel("");
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/Material",
              getObj.ProductCode
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/BatchFlag",
              getObj.BatchFlag
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/ItemNo",
              this.generateRunningItemNo(getObj.ProductCode)
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/MRPController",
              getObj.MRPController
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/ProdnSup",
              getObj.ProdnSup
            );
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/MatGrp",
              getObj.MatGrp
            );
          } else {
            batchDialogModel.setProperty("/Material", getObj.ProductCode);
            batchDialogModel.setProperty("/BatchFlag", getObj.BatchFlag);
            batchDialogModel.setProperty(
              "/ItemNo",
              this.generateRunningItemNo(getObj.ProductCode)
            );
            batchDialogModel.setProperty(
              "/MRPController",
              getObj.MRPController
            );
            batchDialogModel.setProperty("/ProdnSup", getObj.ProdnSup);
            batchDialogModel.setProperty("/MatGrp", getObj.MatGrp);
          }
        }
      },
      _getFragMentbyID: function (sID) {
        var result = Fragment.byId(this.createId("addPoFragment"), sID);
        return result;
      },

      _handleCancelGI: function (oEvent) {
        MessageBox.warning("คุณแน่ใจที่จะ Cancel รายการที่เลือก", {
          actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          emphasizedAction: MessageBox.Action.OK,
          onClose: function (sAction) {
            if (sAction === "OK") {
              that._handleUpdateOdata("Cancel");
            }
          },
        });
      },

      _handleDelete: async function (oEvent) {
        var that = this;
        MessageBox.warning("คุณแน่ใจที่จะลบรายการที่เลือก", {
          actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          emphasizedAction: MessageBox.Action.OK,
          onClose: function (sAction) {
            if (sAction === "OK") {
              that._handleUpdateOdata("Delete");
            }
          },
        });
        // var oTable = this.getView().byId("tableFlushing");
        // var aSelectedItems = oTable.getSelectedItems();
        // var oModel = this.getView().getModel("Flushing");
        // oModel.setProperty("/messageNoti", []);
        // var getNotis = oModel.getProperty("/messageNoti");
        // var oMessage;
        // var that = this;
        // var delList = [];
        // aSelectedItems.forEach(function (oSelectedItem, index) {
        //   var oContext = oSelectedItem.getBindingContext("Flushing");
        //   var sItemPath = oContext.getObject();
        //   var copieObject = {
        //     ...sItemPath,
        //   };
        //   if (sItemPath.temp == true) {
        //     var aItems = oModel.getProperty("/ComponentTemp");
        //     var iIndexToRemove = aItems.findIndex(function (item) {
        //       return item === sItemPath;
        //     });
        //     if (iIndexToRemove !== -1) {
        //       aItems.splice(iIndexToRemove, 1);
        //       oModel.setProperty("/ComponentTemp", aItems);
        //       oMessage = {
        //         title: "รายการ: " + sItemPath.Material,
        //         subtitle: "",
        //         type: MessageType.Success,
        //         message: "ลบสำเร็จ",
        //         description: "รายการ: " + sItemPath.Material + "ลบสำเร็จ",
        //       };
        //       getNotis.push(oMessage);
        //     }
        //   } else {
        //     copieObject["DeleteFlag"] = true;
        //     if (copieObject["DeleteFlag"] === true) {
        //       delList.push(copieObject);
        //     }
        //   }
        // });
        // if (delList.length > 0) {
        //   var result = await that.createOdata(
        //     "ZPPE002LogSet",
        //     { ItemSet: delList },
        //     "Delete"
        //   );
        //   // console.log(result);
        //   result.forEach((msg, index) => {
        //     getNotis.push(msg);
        //     if (aSelectedItems.length == index + 1) {
        //       console.log(msg);
        //       that._handleRefresh(oModel);
        //     }
        //   });
        // } else {
        //   that._handleRefresh(oModel);
        // }
      },
      _handlePost: async function (oEvent) {
        this._PostDateDialog.then(
          function (oDialog) {
            Fragment.byId(
              this.createId("PostingDateDialog"),
              "PostingDate"
            ).setDateValue(new Date());
            this.oBatchDialog = oDialog;
            oDialog.open();
          }.bind(this)
        );

        // this._handleUpdateOdata("Post");
      },
      _ConfirmPostDate: function (oEvent) {
        this.oBatchDialog.close();
        this._handleUpdateOdata("Post");
      },
      _onCancelPost: function (event) {
        this.oBatchDialog.close();
      },
      _handleUpdateOdata: async function (oType) {
        var oTable = this.getView().byId("tableFlushing");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("Flushing");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var ComponentList = oModel.getProperty("/ComponentList");
        var PostDate = Fragment.byId(
          this.createId("PostingDateDialog"),
          "PostingDate"
        ).getDateValue();
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var UpdateList = [];
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("Flushing");
          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };
          if (oType == "Post") {
            delete copieObject.temp;
            delete copieObject.BatchFlag;
            if (oSelectedObject.temp === true) {
              const indexTemp = ComponentTemp.findIndex(
                (item) => item.ItemNo === oSelectedObject.ItemNo
              );
              ComponentTemp.splice(indexTemp, 1);
            }

            copieObject.PostingDate = formatDateInput.DateFormat(PostDate);
            if (copieObject.Material !== "") {
              if (copieObject.ItemNo !== "") {
                if (copieObject.GI == true) {
                  oMessage = {
                    title: "รายการ: " + copieObject.ItemNo,
                    subtitle: "",
                    type: MessageType.Warning,
                    message:
                      "ไม่สามารถโพสต์ได้เนื่องจากมีการนำรายการไปออกเอกสารแล้ว",
                    description: "โปรดทำการ Cancel ก่อนทำรายการ",
                  };
                  getNotis.push(oMessage);
                } else {
                  copieObject.Qty = copieObject.Qty.toString();
                  copieObject.Actual = copieObject.Actual.toString();
                  copieObject.MeterAfter = copieObject.MeterAfter.toString();
                  copieObject.MeterBefore = copieObject.MeterBefore.toString();
                  UpdateList.push(copieObject);
                }
                // if (parseFloat(copieObject.Qty) !== 0) {
                //   copieObject.Qty = copieObject.Qty.toString();
                //   UpdateList.push(copieObject);
                // }
              }
            }
          } else if (oType == "Delete") {
            if (oSelectedObject.temp == true) {
              var iIndexToRemove = ComponentTemp.findIndex(function (item) {
                return item === oSelectedObject;
              });

              var iIndexToRemoveList = ComponentList.findIndex(function (item) {
                return item === oSelectedObject;
              });
              if (iIndexToRemove !== -1 && iIndexToRemoveList !== -1) {
                ComponentTemp.splice(iIndexToRemove, 1);
                oModel.setProperty("/ComponentTemp", ComponentTemp);

                ComponentList.splice(iIndexToRemoveList, 1);
                oModel.setProperty("/ComponentList", ComponentList);

                oMessage = {
                  title: "รายการ: " + oSelectedObject.Material,
                  subtitle: "",
                  type: MessageType.Success,
                  message: "ลบสำเร็จ",
                  description:
                    "รายการ: " + oSelectedObject.Material + "ลบสำเร็จ",
                };

                getNotis.push(oMessage);
              }
            } else {
              if (oSelectedObject.GI == true) {
                oMessage = {
                  title: "รายการ: " + oSelectedObject.ItemNo,
                  subtitle: "",
                  type: MessageType.Warning,
                  message: "ไม่สามารถลบได้เนื่องจากมีการนำไปออกเอกสารแล้ว",
                  description: "โปรดทำการ Cancel ก่อนทำรายการ",
                };
                getNotis.push(oMessage);
              } else {
                copieObject["DeleteFlag"] = true;
                delete copieObject.ItemSet;
                delete copieObject.__metadata;
                if (copieObject["DeleteFlag"] === true) {
                  UpdateList.push(copieObject);
                }
              }
              // copieObject["DeleteFlag"] = true;

              // if (copieObject["DeleteFlag"] === true) {
              //   UpdateList.push(copieObject);
              // }
            }
          }
        });

        if (UpdateList.length > 0) {
          var result = await that.createOdata(
            "ZPPE002LogSet",
            {
              ItemSet: UpdateList,
            },
            oType
          );
          result.forEach((msg, index) => {
            getNotis.push(msg);
            if (aSelectedItems.length == index + 1) {
              that._handleRefresh(oModel);
              this._refreshView();
            }
          });
        } else {
          that._handleRefresh(oModel);
        }
      },
      generateRunningItemNo: function (oMaterial) {
        var highestItemNo = 0;
        var oModel = this.getView().getModel("Flushing");
        var getListItem = oModel.getProperty("/ComponentList");
        var filteredMaterial = getListItem.filter(
          (item) => item.Material === oMaterial
        );
        filteredMaterial.forEach(function (obj) {
          var itemNo = parseInt(obj.ItemNo, 10);
          if (!isNaN(itemNo) && itemNo > highestItemNo) {
            highestItemNo = itemNo;
          }
        });
        var runningItemNo = (highestItemNo + 1).toString().padStart(5, "0");
        // this.oBatchDialog.getModel().setProperty("/ItemNo", runningItemNo);
        return runningItemNo;
      },
      _handleRefresh: function (oModel) {
        this._refreshView();
        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_Message"
        );
        oMessagePopover.setModel(oModel);
      },
      _onCancelButtonPress: function (sEvent) {
        var inPutDialog = Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        );
        inPutDialog.setValue();
        this.oDialog.close();
      },
      _onMessagePopoverPress: function (oEvent) {
        var oSourceControl = oEvent.getSource();
        this._MessageNoti.then(
          function (oMessagePopover) {
            oMessagePopover.openBy(oSourceControl);
          }.bind(this)
        );
      },
      _handleCancel: function (oEvent) {
        var GIPage = this.getView().byId("Flushing"),
          footerState = GIPage.getShowFooter() ? false : true;
        GIPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
      },

      _onCancelBatchchange: function (sEvent) {
        var oModel = this.getView().getModel("Flushing");
        oModel.refresh(true);
        this.oBatchDialog.close();
      },
      _setFormatForm: function (oContext, sType, sInOut, sScreen) {
        var result = FlushingForm.findFormName(sInOut, sScreen);
        var element, fContainer;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext, sType);
          FormEML.push(element);
        });

        fContainer = new FormContainer({
          formElements: [FormEML],
        });
        return fContainer;
      },
      formatPath: function (sType, sPath) {
        var path;
        if (sType === "addNew") {
          path = "dialog>" + sPath;
        } else {
          path = "/" + sPath;
        }
        return path;
      },
      formatEnable: function (sType) {
        var Enable;
        if (sType === "addNew") {
          Enable = false;
        } else {
          Enable = true;
        }
        return Enable;
      },
      calculateActual: function (Before, After) {
        // .toFixed(2)
        var sum = parseFloat(Before) - parseFloat(After);
        if (isNaN(sum)) {
          sum = 0;
        }
        sum = sum.toFixed(2);
        // if (typeof this._BatchObj !== "undefined") {
        //   console.log(this._BatchObj);
        //   // this._BatchObj.Actual = sum.toFixed(2);
        //   // console.log(this._BatchObj);
        // }
        return sum;
      },
      onChange: function (oEvent, sType) {
        //after > before
        var inputControl = oEvent.getSource();
        console.log(inputControl);
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var sNewValue = parseFloat(oEvent.getParameter("value"));
        var oBindingContext, BatchObj;
        if (sType === "addNew") {
          oBindingContext = inputControl.getBindingContext("dialog");
          BatchObj = oBindingContext.getProperty(oBindingContext.sPath);
          console.log(inputControl);
        } else {
          BatchObj = inputControl.getModel().getProperty("/");
          // BatchObj = addBatchModel.getObject("/");
        }
        // this._BatchObj = BatchObj;
        // console.log(BatchObj);
        var BeforeModel = parseFloat(BatchObj.MeterBefore);
        var AfterModel = parseFloat(BatchObj.MeterAfter);
        // console.log(oBindingContext);
        if (BatchObj.ScreenType === "04") {
          if (getLabelText.includes("Before")) {
            // BatchObj.MeterBefore = sNewValue;
            if (parseFloat(AfterModel) < sNewValue) {
              inputControl.setValueState("None");
            } else {
              // BatchObj.MeterBefore = sNewValue;
              inputControl.setValueStateText(
                "Before Used ต้องมากกว่า After Used"
              );
              inputControl.setValueState("Error");
            }
            BatchObj.MeterBefore = sNewValue;
            BatchObj.MeterAfter = BatchObj.MeterAfter;
          } else if (getLabelText.includes("After")) {
            if (parseFloat(BeforeModel) > sNewValue) {
              // BatchObj.MeterAfter = sNewValue;
              inputControl.setValueState("None");
            } else {
              // BatchObj.MeterAfter = sNewValue;
              inputControl.setValueStateText(
                "After Used ต้องน้อยกว่า Before Used"
              );
              inputControl.setValueState("Error");
            }
            BatchObj.MeterAfter = sNewValue;
            BatchObj.MeterBefore = BatchObj.MeterBefore;
          }
        }
        BatchObj.Actual = this.calculateActual(
          BatchObj.MeterBefore,
          BatchObj.MeterAfter
        );
        // console.log(BeforeModel - AfterModel);
        // BatchObj.Actual =
        //   parseFloat(BatchObj.MeterBefore) - parseFloat(BatchObj.MeterAfter);
        // console.log(BatchObj.Actual);
      },
      _detectBidingID: function (oValForm, oContext, sType) {
        var PCodEnabled;
        if (sType == "addNew") {
          PCodEnabled = true;
        } else {
          PCodEnabled = false;
        }
        var result, oInputHelp;

        var setFlexBox = new sap.m.FlexBox({
          alignItems: "Center",
          justifyContent: "SpaceBetween",
        });

        switch (oValForm.valueID) {
          case "Material":
            oInputHelp = new Input({
              enabled: PCodEnabled,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/ProductCodeList",
                template: new sap.ui.core.Item({
                  text: "{ProductCode}",
                }),
              },
              valueHelpRequest: function (oEvent) {
                this.onValueHelpProductCode(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Material"),
                formatter: function (sValue) {
                  console.log(sValue);
                  if (sValue !== undefined) {
                    sValue = sValue.replace(/^0+/, "");
                  }
                  return sValue;
                },
              },
            });

            var setSwitch = new sap.m.Switch({
              enabled: this.formatEnable(sType),
              state: { path: this.formatPath(sType, "InOut") },
              customTextOn: "IN",
              customTextOff: "OUT",
            });
            // setSwitch.addStyleClass("sapThemeBaseBG	sapMSwtOff");
            setFlexBox.addItem(oInputHelp);
            setFlexBox.addItem(setSwitch);
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [setFlexBox],
            });
            break;
          case "Location":
            oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/StorageList",
                template: new sap.ui.core.Item({
                  text: "{StorageLocation}",
                }),
              },
              valueHelpRequest: function (oEvent) {
                this.onValueHelpStorage(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Location"),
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
            oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{Batch}",
                }),
              },
              valueHelpRequest: function (oEvent) {
                this.onValueHelpBatchNo(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Batch"),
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
                  value: { path: this.formatPath(sType, "Qty") },
                  type: "Number",
                  enabled: true,
                  editable: true,
                  description: "Lts.",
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
                    path: this.formatPath(sType, "ItemText"),
                  },
                  editable: true,
                }),
              ],
            });
            break;
          case "ItemNo":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "ItemNo"),
                  },
                  enabled: false,
                  editable: true,
                }),
              ],
            });
            break;
          case "ConvertQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [new Input({})],
            });
            break;
          case "MeterBefore":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "MeterBefore"),
                    // formatter: function (sValue) {
                    //   return parseFloat(sValue);
                    // },
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, sType);
                  }.bind(this),
                  type: "Number",
                  editable: true,
                  description: { path: this.formatPath(sType, "Unit") },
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
                  value: {
                    path: this.formatPath(sType, "MeterAfter"),
                    // formatter: function (sValue) {
                    //   return parseFloat(sValue);
                    // },
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, sType);
                  }.bind(this),
                  type: "Number",
                  editable: true,
                  description: { path: this.formatPath(sType, "Unit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "Actual":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "Actual"),
                    // parts: [
                    //   {
                    //     path: this.formatPath(sType, "MeterBefore"),
                    //   },
                    //   {
                    //     path: this.formatPath(sType, "MeterAfter"),
                    //   },
                    //   {
                    //     path: this.formatPath(sType, "Actual"),
                    //   },
                    // ],
                    // formatter: this.calculateActual.bind(this),
                  },
                  // type: "Number",
                  enabled: false,
                  editable: true,
                  description: { path: this.formatPath(sType, "Unit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
        }

        return result;
      },
    });
  }
);
