sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/format/DateFormat",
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
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Fragment,
    MessageBox,
    DateFormat,
    Message,
    library,
    FlushingForm,
    Label,
    Text,
    Input,
    Form,
    FormContainer,
    FormElement,
    Sorter
  ) {
    "use strict";
    var oDateFormat = DateFormat.getInstance({
      pattern: "yyyyMMdd",
      style: "medium",
      // calendarType: "Buddhist",
    });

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
          name: "zppe0021.view.fragment.addBatch",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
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
          new Sorter("temp", false),
          new Sorter("Material", false),
          new Sorter("itemNo", false),
        ];

        var getFilter = [new Filter("DeleteFlag", "NE", true)];

        oBinding.filter(getFilter);
        oBinding.sort(oSorter);
      },
      highlightFormatter: function (sGI, sTemp) {
        console.log(sTemp);
        if (sTemp == true) {
          return sap.ui.core.MessageType.None;
        } else {
          if (sGI == true) {
            return sap.ui.core.MessageType.Success;
          } else {
            return sap.ui.core.MessageType.Warning;
          }
        }
      },
      statusFormatter: function (sGI, sTemp) {
        if (sTemp == true) {
          return "";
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
        console.log(this._PassDB);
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
          // ProductName: this._PassDB.ProductName,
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
        var batchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );

        var getFormat = this._setFormatForm(newBatch, "addNew");

        var oDialogModel = new JSONModel(newBatch);

        batchForm.removeAllFormContainers();
        batchForm.addFormContainer(getFormat);
        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.open();
          }.bind(this)
        );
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
          var getFormat = this._setFormatForm(oCell, "Edit");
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
          "addBatchForm"
        );
        this._checkValidate(AddbatchForm, "New");
      },
      _checkValidate: function (sForm, sType) {
        var addBatchModel = this.oBatchDialog.getModel();
        var BatchObj = addBatchModel.getObject("/");
        var oModel = this.getView().getModel("Flushing");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var checkValidate = [];
        var Material = this._FormElement(sForm, 0, 1).getAggregation(
          "items"
        )[0];
        var StroageLocation = this._FormElement(sForm, 0, 2);
        var BatchNo = this._FormElement(sForm, 0, 3);
        var Qty = this._FormElement(sForm, 0, 4);
        BatchObj.Qty = parseFloat(BatchObj.Qty);

        if (BatchObj.BatchFlag == true) {
          if (BatchObj.Batch !== "") {
            BatchNo.setValueState("None");
            checkValidate.push(true);
          } else {
            BatchNo.setValueState("Error");
            BatchNo.setValueStateText("โปรดระบุ Batch No.");
            checkValidate.push(false);
          }
        }

        if (BatchObj.Material !== "") {
          Material.setValueState("None");
          checkValidate.push(true);
        } else {
          Material.setValueState("Error");
          Material.setValueStateText("โปรดระบุ Material");
          checkValidate.push(false);
        }

        if (BatchObj.Location !== "") {
          StroageLocation.setValueState("None");
          checkValidate.push(true);
        } else {
          StroageLocation.setValueState("Error");
          StroageLocation.setValueStateText("โปรดระบุ Storage Location");
          checkValidate.push(false);
        }
        if (isNaN(BatchObj.Qty) || BatchObj.Qty === 0) {
          Qty.setValueState("Error");
          Qty.setValueStateText("โปรดระบุ Qty");
          checkValidate.push(false);
        } else {
          Qty.setValueState("None");
          checkValidate.push(true);
        }

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            var oModel = this.getView().getModel("Flushing");
            oModel.setProperty(getPath, BatchObj);
          } else if (sType === "New") {
            ComponentList.push(BatchObj);
            ComponentTemp.push(BatchObj);
          }

          oModel.refresh(true);
          this.oBatchDialog.close();
        }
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
      onSelectionChange: function (oEvent) {},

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

      onValueHelpBatchNo: function (oEvent) {
        var batchDialogModel = this.oBatchDialog.getModel();
        var oFilter = [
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
        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpStorage: function (oEvent) {
        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      onValueHelpProductCode: function (oEvent) {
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
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
        }
        // if (typeof this.oAddBatchDialog.getModel()) {
        //   var addDialogModel = this.oAddBatchDialog.getModel();
        // }

        var getObj = oSelectedItem[0].getObject();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oDailogName == "Stroage") {
          batchDialogModel.setProperty("/Location", getObj.StorageLocation);
          // this.setStroageLocate.setValue(
          //   oSelectedItem[0].getProperty("StorageLocation")
          // );
        } else if (oDailogName == "Batch") {
          // var getBatchObj = oSelectedItem[0].getObject();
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
          batchDialogModel.setProperty("/ProdnSup", filteredProducts.ProdnSup);
          batchDialogModel.setProperty(
            "/MRPController",
            filteredProducts.MRPController
          );
          batchDialogModel.setProperty("/MatGrp", filteredProducts.MatGrp);
        } else if (oDailogName == "Code") {
          batchDialogModel.setProperty("/Material", getObj.ProductCode);
          batchDialogModel.setProperty("/BatchFlag", getObj.BatchFlag);
          batchDialogModel.setProperty(
            "/ItemNo",
            this.generateRunningItemNo(getObj.ProductCode)
          );
          batchDialogModel.setProperty("/MRPController", getObj.MRPController);
          batchDialogModel.setProperty("/ProdnSup", getObj.ProdnSup);
          batchDialogModel.setProperty("/MatGrp", getObj.MatGrp);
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
        this._handleUpdateOdata("Post");
        // var getList = this.getView().byId("tableFlushing");
        // var aSelectedItems = getList.getSelectedItems();
        // var oModel = this.getView().getModel("Flushing");
        // oModel.setProperty("/messageNoti", []);
        // var getNotis = oModel.getProperty("/messageNoti");
        // var ComponentTemp = oModel.getProperty("/ComponentTemp");
        // var that = this;
        // var postlist = [];
        // aSelectedItems.forEach(async function (oSelectedItem, index) {
        //   var oContext = oSelectedItem.getBindingContext("Flushing");
        //   var oSelectedObject = oContext.getObject();
        //   var copieObject = {
        //     ...oSelectedObject,
        //   };
        //   delete copieObject.temp;
        //   delete copieObject.BatchFlag;
        //   if (oSelectedObject.temp === true) {
        //     const indexTemp = ComponentTemp.findIndex(
        //       (item) => item.ItemNo === oSelectedObject.ItemNo
        //     );
        //     ComponentTemp.splice(indexTemp, 1);
        //   }
        //   copieObject.PostingDate = oDateFormat.format(new Date());
        //   if (copieObject.Material !== "") {
        //     if (copieObject.ItemNo !== "") {
        //       if (parseFloat(copieObject.Qty) !== 0) {
        //         copieObject.Qty = copieObject.Qty.toString();
        //         postlist.push(copieObject);
        //       }
        //     }
        //   }
        // });
        // var result = await that.createOdata(
        //   "ZPPE002LogSet",
        //   { ItemSet: postlist },
        //   "Post"
        // );
        // if (postlist.length > 0) {
        //   result.forEach((msg, index) => {
        //     getNotis.push(msg);
        //     if (aSelectedItems.length == index + 1) {
        //       that._handleRefresh(oModel);
        //     }
        //   });
        // }
      },
      _handleUpdateOdata: async function (oType) {
        var oTable = this.getView().byId("tableFlushing");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("Flushing");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var ComponentList = oModel.getProperty("/ComponentList");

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

            copieObject.PostingDate = oDateFormat.format(new Date());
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
      _setFormatForm: function (oContext, sType) {
        var result = FlushingForm.findFormName();
        var element, fContainer;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext, sType);
          FormEML.push(element);
        });

        fContainer = new FormContainer({
          formElements: FormEML,
        });
        return fContainer;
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
              valueHelpRequest: this.onValueHelpProductCode.bind(this),
              value: {
                path: "/Material",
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
              state: { path: "/InOut" },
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
                    path: "/ItemText",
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
                    path: "/ItemNo",
                  },
                  enabled: false,
                  editable: true,
                }),
              ],
            });
        }

        return result;
      },
    });
  }
);
