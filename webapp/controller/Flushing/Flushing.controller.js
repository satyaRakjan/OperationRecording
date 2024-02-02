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
    "sap/ui/layout/GridData",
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
    GroupHeaderListItem,
    GridData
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
          StorageListGR: [],
          BatchHelpList: [],
          messageNoti: [],
          unitList: [],
          ReasonMovement:[]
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

        this._StroageDialogGR = Fragment.load({
          id: this.createId("filterStroageGR"),
          name: "zppe0021.view.fragment.filterStorageLocationGR",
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


      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

        this._TempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel").Flushing;

        this._onClearMsg();
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableFlushing");
        this.getTable.setBusy(true);
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);
        //_FetchSlocData
        var filterPlant = [new Filter("Plant", "EQ", this._Plant)];
        var filterMaterial = [
          new Filter("Plant", "EQ", this._Plant),
       
        ];

        var filterBatch = [
          new Filter("Plant", "EQ", this._Plant),
          // new Filter("UoM", "NotStartsWith", "*"),
        ];
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "03"),
        ];

        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getStorageListGR = this.fetchOdata("SlocHelpSet", filterPlant);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterBatch);
        var getProductList = this.fetchOdata("ProductListSet", filterMaterial);
        var getReason = this.fetchOdata("GetReasonMvtSet", [
          new Filter("TransType", "EQ", "03"),
        ]);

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

        getStorageListGR
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
              oModel.setProperty("/StorageListGR", oDataCopie);
              var TableFilterBatch = Fragment.byId(
                this.createId("filterStroageGR"),
                "StorageLocationDialogGR"
              );

              TableFilterBatch.setModel(oModel);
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
              console.log(oDataCopie);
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

          getReason
          .then(
            function (data) {
              var setDefault = [{ReasonMvt:"",ReasonMvtDesc:""}]
              var oDataCopie = [...data.results];
              console.log(oDataCopie)
              var merageArr = setDefault.concat(oDataCopie)
              oModel.setProperty("/ReasonMovement", merageArr);
             
            }.bind(this)
          )
          .catch(function (oError) {
            // MessageBox.error(oError);
            console.log(oError);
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
      _UpdateTemp: function (sTenp) {
        var tempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel");

        jQuery.sap.storage(jQuery.sap.storage.Type.local).put("TempModel", {
          GI: tempModel.GI,
          GR: tempModel.GR,
          GRUsed: tempModel.GRUsed,
          Flushing: sTenp,
          TimeCon: tempModel.TimeCon,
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

        oBinding.filter(getFilter).sort(oSorter);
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
        if (oGroup.key == "") {
        } else {
          // var groupItem

          return new GroupHeaderListItem({
            title: "RefItem: " + oGroup.key,
            type: "Detail",
            detailPress: function (oEvent) {
              this._handleAdd(oEvent, oGroup.key);
            }.bind(this),
            upperCase: false,
          });
        }
      },
      formateReasonDes:function (sReason){
        var oModel = this.getView().getModel("Flushing");
        var getReason = oModel.getProperty("/ReasonMovement");
        var filterReason = getReason.find(reason => reason.ReasonMvt  === sReason);
        if(filterReason){
          return filterReason.ReasonMvtDesc
        }else{
          return "";
        }
        
      },
      visibleCancel: function (sGI, GI_CANCEL, CancelConfirm) {
        if (sGI == true) {
          if (GI_CANCEL == false && CancelConfirm == false) {
            return true;
          } else if (GI_CANCEL == true && CancelConfirm == false) {
            return false;
          } else if (GI_CANCEL == true && CancelConfirm == true) {
            return false;
          }
        } else {
          return false;
        }
      },

      highlightFormatter: function (sGI, GI_CANCEL, CancelConfirm, sTemp) {
        if (sTemp == true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI == true) {
            if (GI_CANCEL == false && CancelConfirm == false) {
              return sap.ui.core.MessageType.Success;
            } else if (GI_CANCEL == true && CancelConfirm == false) {
              return sap.ui.core.MessageType.Warning;
            } else if (GI_CANCEL == true && CancelConfirm == true) {
              return sap.ui.core.MessageType.Warning;
            }
          } else {
            return sap.ui.core.MessageType.Warning;
          }
        }
      },
      fommatterScreenType: function (sInOut, ScreenType) {
        // console.log(sVal);
        var result;
        if (sInOut === true) {
          if (ScreenType === "01") {
            result = "Net Qty";
          } else if (ScreenType === "02") {
            result = "Measurement";
          }
        } else {
          if (ScreenType === "04") {
            result = "Net Qty";
          } else if (ScreenType === "02") {
            result = "Mass Flow Meter";
          }
        }

        return result;
      },
      statusFormatter: function (sGI, GI_CANCEL, CancelConfirm, sTemp, sEdit) {
        if (sTemp == true) {
          return "New";
        } else {
          if (sEdit || sEdit == true) {
            return "Edited";
          } else {
            if (sGI == true) {
              if (GI_CANCEL == false && CancelConfirm == false) {
                return "Approve";
              } else if (GI_CANCEL == true && CancelConfirm == false) {
                return "Pending Cancel";
              } else if (GI_CANCEL == true && CancelConfirm == true) {
                return "Cancel";
              }
            } else {
              return "Pending";
            }
          }
        }
      },
      FormatCostCenter: function (sVal) {
        // console.log(sVal);
        var result = sVal.replace(/^0+/, "");
        return result;
      },
      _handleAdd: function (oEvent, sType) {
        // var oModel = this.getView().getModel("Flushing");
        var setRefItem;
        if (sType !== "AddNew") {
          setRefItem = sType;
          // var getList = oModel.getProperty("/ComponentList");

          // var filteredData = getList.filter(function (item) {
          //   return item.RefItem === sType;
          // });
          // console.log(filteredData);
        } else {
          setRefItem = "Add New";
          // setListItem = [];
        }
        var oDialogModel = new JSONModel({
          listItem: [],
          InOut: false,
          refItem: setRefItem,
        });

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
              Unit: "",
              BaseUnit: "",
              ProdnSup: "",
              MatGrp: "",
              OrderType: this._PassDB.OrderType,
              RefItem: "",
              DipBefore: "0.000",
              DipAfter: "0.000",
              TempBefore: "0.000",
              TempAfter: "0.000",
              LastBatch: "",
              Density: "0.000",
              DensityLast: "0.000",
              VolumeObs: "0.000",
              EstimateQty: "0.000",
              LossGainQty: "0.000",
              LossGainPercent: "0.000",
              ParallelQty: "0.000",
              ParallelUoM: "",
              ConvertQty: "0.000",
              ConvertUnit: "",
              CancelConfirm: false,
              CWM: "",
              QtyObsBefore: "0.000",
              QtyObsAfter: "0.000",
              ReasonOfMvt:"",
              temp: true,
              // CWM: false,
            };
            getDialogModel.getProperty("/listItem").push(newBatch);
            getDialogModel.refresh(true);
            this._UpdateTable(
              getDialogModel.getProperty("/listItem").length - 1,
              newBatch
            );
          }.bind(this)
        );
      },
      _UpdateTable: function (sIndex, sObj) {
        // console.log(this.oBatchDialog.getModel("dialog"));
        var batchList = Fragment.byId(
          this.createId("addBatchDialog"),
          "ListDialog"
        );

        var batchInOut = Fragment.byId(
          this.createId("addBatchDialog"),
          "InOut"
        );
        var batchScreen;
        if (batchInOut.getState() == true) {
          batchScreen = Fragment.byId(
            this.createId("addBatchDialog"),
            "ScreenTypeIN"
          );
        } else {
          batchScreen = Fragment.byId(
            this.createId("addBatchDialog"),
            "ScreenType"
          );
        }

        var batchModel = batchList
          .getModel("dialog")
          .getContext("/listItem")
          .getObject();
        sObj.ItemNo = this.generateRunningItemNo(batchModel, "addNew");
        // sObj.Index = sIndex;
        sObj.InOut = batchInOut.getState();
        sObj.ScreenType = batchScreen.getSelectedKey();
        if (sObj.ScreenType == "02" && sObj.InOut == false) {
          sObj.Unit = "KG";
        }
        var getFormat = this._setFormatForm(
          sObj,
          "addNew",
          batchInOut.getState(),
          batchScreen.getSelectedKey(),
          sIndex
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
        console.log(getFormat);
        batchForm.addFormContainer(getFormat);
        var iIndex = sIndex;
        batchList.getItems()[iIndex].addContent(batchForm);
      },
      _onSwitchChange: function (oEvent) {
        var getState = oEvent.getParameters("state");
        var getDialogModel = this.oBatchDialog.getModel("dialog");
        getDialogModel.setProperty("/InOut", getState.state);
        // getDialogModel.refresh(true);
      },
      DeleteDialog: function (oEvent) {
        var oList = oEvent.getSource(),
          oItem = oEvent.getParameter("listItem"),
          sPath = oItem.getBindingContext("dialog").getPath();
        var index = sPath.replace(/[^0-9\\.]+/g, "");
        // oList.removeItem(index);

        this._addBatchDialog.then(
          function (oDialog) {
            var getDialogModel = oDialog
              .getModel("dialog")
              .getProperty("/listItem");

            getDialogModel.splice(index, 1);
            oDialog.getModel("dialog").refresh(true);
          }.bind(this)
        );
      },
      onSelectionChange: function (oEvent) {
        var oTable = oEvent.getSource();
        var aSelectedItems = oTable.getSelectedItems();
        aSelectedItems.forEach(function (oSelectedItem) {
          var oContext = oSelectedItem.getBindingContext("Flushing");
          var getApprove = oContext.getProperty("GI");
          if (getApprove == true) {
            oSelectedItem.setSelected(false);
          }
        });
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Flushing");
        var oModel = this.getView().getModel("Flushing");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        console.log(oCell);

        var getApprove = oCell.getProperty("GI");
        if (getApprove == true) {
          MessageBox.warning(
            "รายการนี้มีการนำไปออกเอกสารแล้วไม่สารมารถแก้ไขได้"
          );
        } else {
          this._setUnit(oCell.getObject().Material, "Edit");

          var getFormat = this._setFormatForm(
            oCell.getObject(),
            "Edit",
            oCell.getProperty("InOut"),
            oCell.getProperty("ScreenType"),
            0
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
          if (val.BatchFlag == true) {
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 3),
                "string",
                val.Batch,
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

          if (val.InOut === false && val.ScreenType === "02") {
            if (parseFloat(val.MeterBefore) >= parseFloat(val.MeterAfter)) {
              this._FormElement(getContent, 0, 4).setValueState("Error");
              this._FormElement(getContent, 0, 4).setValueStateText(
                "Before Used ต้องน้อยกว่า  After Used"
              );
              checkValidate.push(false);
            } else {
              this._FormElement(getContent, 0, 4).setValueState("None");
              checkValidate.push(true);
            }

            if (parseFloat(val.MeterAfter) <= parseFloat(val.MeterBefore)) {
              this._FormElement(getContent, 0, 5).setValueState("Error");
              this._FormElement(getContent, 0, 5).setValueStateText(
                "After Used ต้องมากกว่า Before Used "
              );
              checkValidate.push(false);
            } else {
              this._FormElement(getContent, 0, 5).setValueState("None");
              checkValidate.push(true);
            }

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
          } else if (val.InOut === true && val.ScreenType === "02") {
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
            // var oModel = this.getView().getModel("Flushing");
            // BatchObj[0].Actual = this.calculateActual(
            //   BatchObj[0].MeterBefore,
            //   BatchObj[0].MeterAfter
            // );
            // if (
            //   BatchObj[0].InOut === false &&
            //   BatchObj[0].ScreenType === "02"
            // ) {
            //   BatchObj[0].Qty = this.calculateActual(
            //     BatchObj[0].MeterBefore,
            //     BatchObj[0].MeterAfter
            //   );
            // }

            BatchObj[0]["EditState"] = true;
            oModel.setProperty(getPath, BatchObj[0]);
            oModel.refresh(true);
            this.oBatchDialog.close();
          } else if (sType === "addNew") {
            var setItemRef;
            var getRefItem = addBatchModel.getProperty("/refItem");

            if (getRefItem !== "Add New") {
              setItemRef = getRefItem;
            } else {
              setItemRef = BatchObj[0].Material + "|" + BatchObj[0].ItemNo;
              // if (BatchObj.length > 1) {
              //   setItemRef = BatchObj[0].Material + "|" + BatchObj[0].ItemNo;
              // } else {
              //   setItemRef = "";
              // }
            }
            Object.entries(BatchObj).forEach(async ([key, val]) => {
              val.RefItem = setItemRef;
              console.log(val);
              // val.Actual = this.calculateActual(
              //   val.MeterBefore,
              //   val.MeterAfter
              // );
              // if (val.InOut === false && val.ScreenType === "02") {
              //   val.Qty = this.calculateActual(
              //     BatchObj[0].MeterBefore,
              //     BatchObj[0].MeterAfter
              //   );
              // }

              // if (val.InOut === true && val.ScreenType === "02") {
              //   var getVolObs = await this.convertObs(
              //     val.Location,
              //     val.Density,
              //     val.TempBefore,
              //     val.TempAfter,
              //     val.DipBefore,
              //     val.DipAfter
              //   );
              //   if (getVolObs) {
              //     val.VolumeObs = getVolObs;
              //     val.Qty = getVolObs;
              //   }
              // }
              ComponentList.push(val);
              ComponentTemp.push(val);
            });
            this._UpdateTemp(ComponentTemp);
            oModel.refresh(true);
            this.oBatchDialog.close();
          }

          // oModel.refresh(true);
          // this.oBatchDialog.close();
          // this.oBatchDialog.destroy();
          // oModel.refresh(true);
          // this.oBatchDialog.close();

          // oModel.refresh(true);
        }
      },
      _returnValidate: function (sElment, sType, sVal, sText) {
        var result;

        if (sType === "string") {
          if (sVal) {
            sElment.setValueState("None");
            result = true;
          } else {
            sElment.setValueState("Error");
            sElment.setValueStateText("โปรดระบุ " + sText);
            result = false;
          }
        } else if (sType === "number") {
          if (
            Number.isInteger(parseFloat(sVal)) == true ||
            Number.isFinite(parseFloat(sVal)) == true
          ) {
            sElment.setValueState("None");
            result = true;
          } else {
            sElment.setValueState("Error");
            sElment.setValueStateText("โปรดระบุ " + sText);
            result = false;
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

          var Location = this.HelpAddNew.getProperty(
            this.HelpAddNew.sPath + "/Location"
          );
          var Material = this.HelpAddNew.getProperty(
            this.HelpAddNew.sPath + "/Material"
          );
          var InOut = this.HelpAddNew.getProperty(
            this.HelpAddNew.sPath + "/InOut"
          );

          if (InOut === false) {
            oFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"));
            if (Location === "") {
            } else {
              oFilter.push(
                new Filter(
                  "StorageLocation",
                  FilterOperator.Contains,
                  this.HelpAddNew.getProperty(
                    this.HelpAddNew.sPath + "/Location"
                  )
                )
              );
            }
            if (Material === "") {
              oFilter.push(
                new Filter("ProductCode", FilterOperator.Contains, "***")
              );
            } else {
              oFilter.push(
                new Filter(
                  "ProductCode",
                  FilterOperator.Contains,
                  this.HelpAddNew.getProperty(
                    this.HelpAddNew.sPath + "/Material"
                  )
                )
              );
            }
          } else {
            oFilter.push(new Filter("Batch", FilterOperator.NE, "DAMAGE"));
          }
        } else {
          this.HelpAddNew = "";
          var batchDialogModel = this.oBatchDialog.getModel();
          var InOut = batchDialogModel.getProperty("/InOut");

          if (InOut === false) {
            oFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"));
            oFilter.push(
              new Filter(
                "StorageLocation",
                FilterOperator.Contains,
                batchDialogModel.getProperty("/Location")
              )
            );
            oFilter.push(
              new Filter(
                "ProductCode",
                FilterOperator.Contains,
                batchDialogModel.getProperty("/Material")
              )
            );
          }

          // oFilter = [
          //   new Filter(
          //     "StorageLocation",
          //     FilterOperator.Contains,
          //     batchDialogModel.getProperty("/Location")
          //   ),
          //   new Filter(
          //     "ProductCode",
          //     FilterOperator.Contains,
          //     batchDialogModel.getProperty("/Material")
          //   ),
          // ];
        }
        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpStorage: function (oEvent, sType) {
        var Material, InOut;
        var oFilter = [];
        if (sType === "addNew") {
          this.HelpAddNew = oEvent
            .getSource()
            .getParent()
            .getBindingContext("dialog");

          Material = this.HelpAddNew.getProperty(
            this.HelpAddNew.sPath + "/Material"
          );

          InOut = this.HelpAddNew.getProperty(this.HelpAddNew.sPath + "/InOut");
        } else {
          var batchDialogModel = this.oBatchDialog.getModel();
          this.HelpAddNew = "";
          Material = batchDialogModel.getProperty("/Material");
          InOut = batchDialogModel.getProperty("/InOut");
        }

        if (InOut === false) {
          oFilter.push(new Filter("ProductCode", FilterOperator.EQ, Material));
        } else {
          // oFilter.push(new Filter("ProductCode", FilterOperator.EQ, Material));
        }

        var sInputValue = oEvent.getSource().getValue();
        if (InOut === true) {
          this._StroageDialogGR.then(function (oDialog) {
            oDialog.getBinding("items").filter(oFilter);
            oDialog.open(sInputValue);
          });
        } else if (InOut === false) {
          this._StroageDialog.then(function (oDialog) {
            oDialog.getBinding("items").filter(oFilter);
            oDialog.open(sInputValue);
          });
        }
      },
      onValueHelpProductCode: function (oEvent, sType) {
        var InOut;
        var oFilter = [];
        if (sType === "addNew") {
          this.HelpAddNew = oEvent
            .getSource()
            .getParent()
            .getBindingContext("dialog");

          InOut = this.HelpAddNew.getProperty(this.HelpAddNew.sPath + "/InOut");
        } else {
          var batchDialogModel = this.oBatchDialog.getModel();
          this.HelpAddNew = "";
          var InOut = batchDialogModel.getProperty("/InOut");
        }

        oFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZI"));
        oFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZR"));
        oFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZJ"));

        // new Filter("MatType", "StartsWith", "ZI"),
        // new Filter("MatType", "StartsWith", "ZR"),
        var sInputValue = oEvent.getSource().getValue();
        this._ProductCodeDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      removeDuplicateObjects: function (arr) {
        return arr.filter((obj, index, self) => {
          return index === self.findIndex((o) => o.UoM === obj.UoM);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var getMatertial, InOut;
        if (this.HelpAddNew) {
          var helpModel = this.HelpAddNew.getModel("");
          getMatertial = helpModel.getProperty(
            this.HelpAddNew.sPath + "/Material"
          );
          InOut = this.HelpAddNew.getProperty(this.HelpAddNew.sPath + "/InOut");
        } else {
          var batchDialogModel = this.oBatchDialog.getModel();
          getMatertial = batchDialogModel.getProperty("/Material");
          InOut = batchDialogModel.getProperty("/InOut");
        }

        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        if (oDailogName == "Stroage") {
          if (InOut === false) {
            oFilter.push(
              new Filter("StorageLocation", FilterOperator.Contains, sValue),
              new Filter("Description", FilterOperator.Contains, sValue),
              new Filter("ProductCode", FilterOperator.EQ, getMatertial)
            );
            // oFilter = new sap.ui.model.Filter(oFilter, false);
          } else {
            oFilter.push(
              new Filter("StorageLocation", FilterOperator.Contains, sValue),
              new Filter("Description", FilterOperator.Contains, sValue)
            );
            oFilter = new sap.ui.model.Filter(oFilter, false);
          }

          // oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Batch") {
          if (InOut === false) {
            oFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"));
            oFilter.push(
              new Filter("Batch", FilterOperator.Contains, sValue),
              new Filter("ProductCode", FilterOperator.EQ, getMatertial)
            );
          } else {
            // oFilter.push(new Filter("Batch", FilterOperator.NE, "DAMAGE"));
            oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
          }
          
        } else if (oDailogName == "Code") {

          oFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZI"));
          oFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZR"));
          oFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZJ"));
          oFilter.push(
            new Filter("ProductCode", FilterOperator.Contains, sValue)
          );

          // oFilter = new sap.ui.model.Filter(oFilter, false);
        }
        console.log(oFilter)
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },

      _onFilterConfirm: async function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
        }
        if (oSelectedItem) {
          var getObj = oSelectedItem[0].getObject();
          var oModel = this.getView().getModel("Flushing");
          var productCodeList = oModel.getProperty("/ProductCodeList");
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === getObj.ProductCode
          );
          var setUnit, getDen;
          oEvent.getSource().getBinding("items").filter([]);
        }

        if (!oSelectedItem) {
          return;
        }
        if (oDailogName == "Stroage") {
          if (this.HelpAddNew) {
            var helpModel = this.HelpAddNew.getModel("");
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/Location",
              getObj.StorageLocation
            );
            helpModel.setProperty(this.HelpAddNew.sPath + "/Batch", "");
          } else {
            batchDialogModel.setProperty("/Location", getObj.StorageLocation);
            // batchDialogModel.setProperty("/Batch", "");
          }
        } else if (oDailogName == "Batch") {
          if (this.HelpAddNew) {
            var helpModel = this.HelpAddNew.getModel("");
            var getObjBatch = helpModel.getObject(this.HelpAddNew.sPath);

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

            if (filteredProducts) {
              if (
                helpModel.getProperty(this.HelpAddNew.sPath + "/InOut") ==
                  false &&
                helpModel.getProperty(this.HelpAddNew.sPath + "/ScreenType") ==
                  "02"
              ) {
                setUnit = "KG";
              } else {
                setUnit = filteredProducts.Unit;
              }
              helpModel.setProperty(
                this.HelpAddNew.sPath + "/CWM",
                filteredProducts.CWM
              );
              helpModel.setProperty(this.HelpAddNew.sPath + "/Unit", setUnit);
              helpModel.setProperty(
                this.HelpAddNew.sPath + "/BaseUnit",
                filteredProducts.Unit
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

              if (getObjBatch.InOut == true && getObjBatch.ScreenType == "02") {
                var setLastBatch = await this.findLastBatch(
                  getObjBatch.Material,
                  getObjBatch.Plant,
                  getObjBatch.Location
                );
                if (setLastBatch) {
                  helpModel.setProperty(
                    this.HelpAddNew.sPath + "/LastBatch",
                    setLastBatch
                  );
                  var getDen = await this.findDensity(
                    getObjBatch.Material,
                    getObjBatch.Plant,
                    getObjBatch.LastBatch
                  );
                  if (getDen) {
                    helpModel.setProperty(
                      this.HelpAddNew.sPath + "/DensityLast",
                      getDen
                    );
                  }
                }
              }
            }
            this._setUnit(getObj.ProductCode, "Add", getObjBatch);
            this._FetchSlocData(getObj);
            helpModel.refresh(true);
            // }
          } else {
            var getObjBatch = batchDialogModel.getObject("/");
            batchDialogModel.setProperty("/Batch", getObj.Batch);
            batchDialogModel.setProperty("/Location", getObj.StorageLocation);
            if (filteredProducts) {
              batchDialogModel.setProperty(
                "/ProdnSup",
                filteredProducts.ProdnSup
              );
              batchDialogModel.setProperty(
                "/MRPController",
                filteredProducts.MRPController
              );
              batchDialogModel.setProperty("/MatGrp", filteredProducts.MatGrp);

              if (
                batchDialogModel.getProperty("/InOut") == false &&
                batchDialogModel.getProperty("/ScreenType") == "02"
              ) {
                setUnit = "KG";
              } else {
                setUnit = filteredProducts.Unit;
              }
              batchDialogModel.setProperty("/Unit", setUnit);
              batchDialogModel.setProperty("/BaseUnit", filteredProducts.Unit);

              if (getObjBatch.InOut == true && getObjBatch.ScreenType == "02") {
                var setLastBatch = await this.findLastBatch(
                  getObjBatch.Material,
                  getObjBatch.Plant,
                  getObjBatch.Location
                );
                if (setLastBatch) {
                  batchDialogModel.setProperty("/LastBatch", setLastBatch);
                  var getDen = await this.findDensity(
                    getObjBatch.Material,
                    getObjBatch.Plant,
                    getObjBatch.LastBatch
                  );
                  if (getDen) {
                    batchDialogModel.setProperty("/DensityLast", getDen);
                  }
                }
              }
            }
            this._setUnit(getObj.ProductCode, "Edit");
            this._FetchSlocData(getObj);
          }
        } else if (oDailogName == "Code") {
          if (this.HelpAddNew) {
            var helpModel = this.HelpAddNew.getModel("");
            var getObjBatch = helpModel.getObject(this.HelpAddNew.sPath);

            helpModel.setProperty(
              this.HelpAddNew.sPath + "/Material",
              getObj.ProductCode
            );
            helpModel.setProperty(this.HelpAddNew.sPath + "/Batch", "");
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/BatchFlag",
              getObj.BatchFlag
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

            if (
              helpModel.getProperty(this.HelpAddNew.sPath + "/InOut") ==
                false &&
              helpModel.getProperty(this.HelpAddNew.sPath + "/ScreenType") ==
                "02"
            ) {
              setUnit = "KG";
            } else {
              setUnit = getObj.Unit;
            }

            helpModel.setProperty(this.HelpAddNew.sPath + "/CWM", getObj.CWM);
            helpModel.setProperty(this.HelpAddNew.sPath + "/Unit", setUnit);
            helpModel.setProperty(
              this.HelpAddNew.sPath + "/BaseUnit",
              getObj.Unit
            );
            this._setUnit(getObj.ProductCode, "Add", getObjBatch);
            // this._setUnit(getObj.ProductCode);
            this._FetchSlocData(getObj);
            helpModel.refresh(true);
          } else {
            batchDialogModel.setProperty("/Material", getObj.ProductCode);
            batchDialogModel.setProperty("/Batch", "");
            batchDialogModel.setProperty("/BatchFlag", getObj.BatchFlag);
            batchDialogModel.setProperty(
              "/MRPController",
              getObj.MRPController
            );

            batchDialogModel.setProperty("/ProdnSup", getObj.ProdnSup);
            batchDialogModel.setProperty("/MatGrp", getObj.MatGrp);
            if (
              batchDialogModel.getProperty("/InOut") == false &&
              batchDialogModel.getProperty("/ScreenType") == "02"
            ) {
              setUnit = "KG";
            } else {
              setUnit = getObj.Unit;
            }

            batchDialogModel.setProperty("/Unit", setUnit);
            batchDialogModel.setProperty("/BaseUnit", getObj.Unit);
            this._setUnit(getObj.ProductCode, "Edit");
            // this._setUnit(getObj.ProductCode);
            this._FetchSlocData(getObj);
          }
        }
      },
      _FetchSlocData: function (sMaterial) {
        var oModel = this.getView().getModel("Flushing");

        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          // new Filter("ProductCode", "EQ", sMaterial.ProductCode),
        ];
        var getStorageList = this.fetchOdata("BatchHelpSet", setFilter);

        var getStockList = this.fetchOdata("StockHelpSet", setFilter);

        if (sMaterial.BatchFlag == true) {
          getStorageList
            .then(
              function (data) {
                var oDataCopie = [...data.results];
                console.log(data);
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
        } else {
          getStockList
            .then(
              function (data) {
                var oDataCopie = [...data.results];
                console.log(oDataCopie);
                oModel.setProperty("/StorageList", oDataCopie);
                var TableFilterStroage = Fragment.byId(
                  this.createId("filterStroage"),
                  "StorageLocationDialog"
                );
                TableFilterStroage.setModel(oModel);
                // TableFilterStroage.refresh(true);
              }.bind(this)
            )
            .catch(function (oError) {
              MessageBox.error(oError);
              console.log(oError);
            });
        }
      },
      onChangeMaterial: async function (oEvent) {
        var getModelObj, getPath;
        var getObjet = oEvent
          .getSource()
          .getParent()
          .getBindingContext("dialog");
        if (getObjet) {
          getPath = getObjet.sPath;
          getModelObj = getObjet.getModel("");
        } else {
          getModelObj = this.oBatchDialog.getModel();
        }
        var oModel = this.getView().getModel("Flushing");
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }

        var setUnit;
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var filteredProducts = productCodeList.find(
          (product) => product.ProductCode === getInputValue
        );
        if (getPath) {
          getModelObj.setProperty(getPath + "/Material", getInputValue);
          getModelObj.setProperty(getPath + "/Batch", "");
          getModelObj.setProperty(getPath + "/Location", "");

          if (filteredProducts) {
            getModelObj.setProperty(getPath + "/CWM", filteredProducts.CWM);

            getModelObj.setProperty(
              getPath + "/BatchFlag",
              filteredProducts.BatchFlag
            );
            getModelObj.setProperty(
              getPath + "/MRPController",
              filteredProducts.MRPController
            );
            getModelObj.setProperty(
              getPath + "/ProdnSup",
              filteredProducts.ProdnSup
            );
            getModelObj.setProperty(
              getPath + "/MatGrp",
              filteredProducts.MatGrp
            );
            // getModelObj.setProperty(getPath + "/CWM", filteredProducts.CWM);

            if (
              getModelObj.getProperty(getPath + "/InOut") == false &&
              getModelObj.getProperty(getPath + "/ScreenType") == "02"
            ) {
              setUnit = "KG";
            } else {
              setUnit = filteredProducts.Unit;
            }

            getModelObj.setProperty(getPath + "/Unit", setUnit);
            getModelObj.setProperty(
              getPath + "/BaseUnit",
              filteredProducts.Unit
            );
            this._setUnit(
              filteredProducts.ProductCode,
              "Add",
              getModelObj.getObject(getPath)
            );
            this._FetchSlocData(filteredProducts);
            getModelObj.refresh(true);
          }

          // findLastBatch
        } else {
          getModelObj.setProperty("/Material", getInputValue);
          getModelObj.setProperty("/Batch", "");
          getModelObj.setProperty("/Location", "");
          if (filteredProducts) {
            getModelObj.setProperty("/BatchFlag", filteredProducts.BatchFlag);
            getModelObj.setProperty(
              "/MRPController",
              filteredProducts.MRPController
            );
            getModelObj.setProperty("/CWM", filteredProducts.CWM);
            getModelObj.setProperty("/ProdnSup", filteredProducts.ProdnSup);
            getModelObj.setProperty("/MatGrp", filteredProducts.MatGrp);
            // getModelObj.setProperty("/CWM", filteredProducts.CWM);

            if (
              getModelObj.getProperty("/InOut") == false &&
              getModelObj.getProperty("/ScreenType") == "02"
            ) {
              setUnit = "KG";
            } else {
              setUnit = filteredProducts.Unit;
            }

            getModelObj.setProperty("/Unit", setUnit);
            getModelObj.setProperty("/BaseUnit", filteredProducts.Unit);
            this._setUnit(filteredProducts.ProductCode, "Edit");
            this._FetchSlocData(filteredProducts);
          }
        }
      },
      onChangeSloc: function (oEvent) {
        var getModelObj, getPath;
        var getObjet = oEvent
          .getSource()
          .getParent()
          .getBindingContext("dialog");
        if (getObjet) {
          getPath = getObjet.sPath;
          getModelObj = getObjet.getModel("");
        } else {
          getModelObj = this.oBatchDialog.getModel();
        }

        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }
        if (getPath) {
          getModelObj.setProperty(getPath + "/Location", getInputValue);
          // getModelObj.setProperty(getPath + "/Batch", "");
          // helpModel.setProperty(this.HelpAddNew.sPath + "/Batch", "");
        } else {
          getModelObj.setProperty("/Location", getInputValue);
          // getModelObj.setProperty(getPath + "/Batch", "");
          // batchDialogModel.setProperty("/Batch", "");
        }
      },
      onChangeBatch: async function (oEvent) {
        var getModelObj, getPath;
        var getObjet = oEvent
          .getSource()
          .getParent()
          .getBindingContext("dialog");
        if (getObjet) {
          getPath = getObjet.sPath;
          getModelObj = getObjet.getModel("");
        } else {
          getModelObj = this.oBatchDialog.getModel();
        }

        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }

        var oModel = this.getView().getModel("Flushing");
        var filteredBatchHelp = oModel
          .getProperty("/BatchHelpList")
          .find((product) => product.Batch === getInputValue);
        var productCodeList = oModel.getProperty("/ProductCodeList");
        if (filteredBatchHelp) {
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === filteredBatchHelp.ProductCode
          );
        }

        var setUnit, getDen;

        if (getPath) {
          if (filteredBatchHelp) {
            getModelObj.setProperty(
              getPath + "/Batch",
              filteredBatchHelp.Batch
            );
            getModelObj.setProperty(
              getPath + "/Location",
              filteredBatchHelp.StorageLocation
            );
            getModelObj.setProperty(
              getPath + "/Material",
              filteredBatchHelp.ProductCode
            );
          }

          if (filteredProducts) {
            getModelObj.setProperty(getPath + "/CWM", filteredProducts.CWM);

            if (
              getModelObj.getProperty(getPath + "/InOut") == false &&
              getModelObj.getProperty(getPath + "/ScreenType") == "02"
            ) {
              setUnit = "KG";
            } else {
              setUnit = filteredProducts.Unit;
            }
            getModelObj.setProperty(getPath + "/Unit", setUnit);
            getModelObj.setProperty(
              getPath + "/BaseUnit",
              filteredProducts.Unit
            );
            getModelObj.setProperty(
              getPath + "/MRPController",
              filteredProducts.MRPController
            );
            getModelObj.setProperty(
              getPath + "/ProdnSup",
              filteredProducts.ProdnSup
            );
            getModelObj.setProperty(
              getPath + "/MatGrp",
              filteredProducts.MatGrp
            );
            var getObjBatch = getModelObj.getObject(getPath);
            if (getObjBatch.InOut == true && getObjBatch.ScreenType == "02") {
              var setLastBatch = await this.findLastBatch(
                getObjBatch.Material,
                getObjBatch.Plant,
                getObjBatch.Location
              );
              if (setLastBatch) {
                getModelObj.setProperty(getPath + "/LastBatch", setLastBatch);
                var getDen = await this.findDensity(
                  getObjBatch.Material,
                  getObjBatch.Plant,
                  getObjBatch.LastBatch
                );
                if (getDen) {
                  getModelObj.setProperty(getPath + "/DensityLast", getDen);
                }
              }
            }

            this._setUnit(
              filteredProducts.ProductCode,
              "Add",
              getModelObj.getObject(getPath)
            );
            this._FetchSlocData(filteredProducts);
            getModelObj.refresh(true);
          }
        } else {
          getModelObj.setProperty("/Batch", filteredBatchHelp.Batch);
          getModelObj.setProperty(
            "/Location",
            filteredBatchHelp.StorageLocation
          );

          if (filteredProducts) {
            getModelObj.setProperty("/CWM", filteredProducts.CWM);

            getModelObj.setProperty("/ProdnSup", filteredProducts.ProdnSup);
            getModelObj.setProperty(
              "/MRPController",
              filteredProducts.MRPController
            );
            getModelObj.setProperty("/MatGrp", filteredProducts.MatGrp);
            if (
              getModelObj.getProperty("/InOut") == false &&
              getModelObj.getProperty("/ScreenType") == "02"
            ) {
              setUnit = "KG";
            } else {
              setUnit = filteredProducts.Unit;
            }

            getModelObj.setProperty("/Unit", setUnit);
            getModelObj.setProperty("/BaseUnit", filteredProducts.Unit);

            var getObjBatch = getModelObj.getObject("/");
            if (getObjBatch.InOut == true && getObjBatch.ScreenType == "02") {
              var setLastBatch = await this.findLastBatch(
                getObjBatch.Material,
                getObjBatch.Plant,
                getObjBatch.Location
              );
              if (setLastBatch) {
                getModelObj.setProperty("/LastBatch", setLastBatch);
                var getDen = await this.findDensity(
                  getObjBatch.Material,
                  getObjBatch.Plant,
                  getObjBatch.LastBatch
                );
                if (getDen) {
                  getModelObj.setProperty("/DensityLast", getDen);
                }
              }
            }
          }
          this._setUnit(filteredBatchHelp.ProductCode, "Edit");
          this._FetchSlocData(filteredProducts);
          // this._setUnit(filteredBatchHelp.ProductCode);
        }
      },
      onSuggestLocation: function (oEvent) {
        var getModelObj, getPath, getSloc, getMat, getInOut;
        var getObjet = oEvent
          .getSource()
          .getParent()
          .getBindingContext("dialog");
        if (getObjet) {
          getPath = getObjet.sPath;
          getModelObj = getObjet.getModel("");
          getSloc = getModelObj.getProperty(getPath + "/Location");
          getMat = getModelObj.getProperty(getPath + "/Material");
          getInOut = getModelObj.getProperty(getPath + "/InOut");
        } else {
          getModelObj = this.oBatchDialog.getModel();
          getSloc = getModelObj.getProperty("/Location");
          getMat = getModelObj.getProperty("/Material");
          getInOut = getModelObj.getProperty("/InOut");
        }
        var sTerm = oEvent.getParameter("suggestValue");
        var aFilters = [];

        if (getInOut === false) {
          if (getMat) {
            aFilters.push(new Filter("ProductCode", FilterOperator.EQ, getMat));
          } else {
            aFilters.push(new Filter("ProductCode", FilterOperator.EQ, "***"));
          }
        } else {
        }

        if (sTerm) {
          aFilters.push(
            new Filter("StorageLocation", FilterOperator.Contains, sTerm)
          );
        }
        oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
      },
      onSuggestMaterial: function (oEvent) {
        var getModelObj, getPath, getSloc, getMat, getInOut;
        var getObjet = oEvent
          .getSource()
          .getParent()
          .getBindingContext("dialog");

        if (getObjet) {
          getPath = getObjet.sPath;
          getModelObj = getObjet.getModel("");
          getSloc = getModelObj.getProperty(getPath + "/Location");
          getMat = getModelObj.getProperty(getPath + "/Material");
          getInOut = getModelObj.getProperty(getPath + "/InOut");
        } else {
          getModelObj = this.oBatchDialog.getModel();
          getSloc = getModelObj.getProperty("/Location");
          getMat = getModelObj.getProperty("/Material");
          getInOut = getModelObj.getProperty("/InOut");
        }
        var aFilters = [
          new Filter("ProductCode", FilterOperator.Contains, getMat),
        ];

        aFilters.push(new Filter("MatType", FilterOperator.StartsWith, "ZI"));
        aFilters.push(new Filter("MatType", FilterOperator.StartsWith, "ZR"));
        aFilters.push(new Filter("MatType", FilterOperator.StartsWith, "ZJ"));

        oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
      },
      onSuggestBatch: function (oEvent) {
        var getModelObj, getPath, getSloc, getMat, getInOut;
        var getObjet = oEvent
          .getSource()
          .getParent()
          .getBindingContext("dialog");
        if (getObjet) {
          getPath = getObjet.sPath;
          getModelObj = getObjet.getModel("");
          getSloc = getModelObj.getProperty(getPath + "/Location");
          getMat = getModelObj.getProperty(getPath + "/Material");
          getInOut = getModelObj.getProperty(getPath + "/InOut");
        } else {
          getModelObj = this.oBatchDialog.getModel();
          getSloc = getModelObj.getProperty("/Location");
          getMat = getModelObj.getProperty("/Material");
          getInOut = getModelObj.getProperty("/InOut");
        }

        var sTerm = oEvent.getParameter("suggestValue");

        var aFilters = [
          // new Filter("StorageLocation", FilterOperator.EQ, getSloc),
        ];

        if (getInOut === false) {
          aFilters.push(new Filter("ProductCode", FilterOperator.EQ, getMat));

          if (getSloc) {
            aFilters.push(
              new Filter("StorageLocation", FilterOperator.EQ, getSloc)
            );
          } else {
            aFilters.push(
              new Filter("StorageLocation", FilterOperator.Contains, getSloc)
            );
          }
          aFilters.push(new Filter("URStock", FilterOperator.NE, "0.000"));
        } else {
          aFilters.push(new Filter("Batch", FilterOperator.NE, "DAMAGE"));
        }

        if (sTerm) {
          aFilters.push(new Filter("Batch", FilterOperator.Contains, sTerm));
        }
        console.log(aFilters);
        oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
      },
      _setUnit: function (sProductCode, sType, sObj) {
        var oModel = this.getView().getModel("Flushing");
        console.log(sProductCode);
        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", sProductCode),
        ]);

        getUnit
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              const uniqueArray = this.removeDuplicateObjects(oDataCopie);
              oModel.setProperty("/unitList", uniqueArray);

              if (sType === "Add") {
                var setConvertUnit = uniqueArray.find(
                  (obj) => obj.UoM !== sObj.Unit
                );

                var setUnit;
                if (setConvertUnit) {
                  setUnit = setConvertUnit.UoM;
                } else {
                  setUnit = sObj.Unit;
                }
                // console.log(setConvertUnit);
                if (sObj.CWM === true) {
                  sObj.ParallelUoM = setUnit;
                } else {
                  sObj.ConvertUnit = setUnit;
                }
                // sObj.Qty = 0;
              }
              oModel.refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.log(oError);
          });
      },
      _getFragMentbyID: function (sID) {
        var result = Fragment.byId(this.createId("addPoFragment"), sID);
        return result;
      },

      _handleCancelGI: function (oEvent) {
        var oButton = oEvent.getSource();
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oContext = oButton.getBindingContext("Flushing");
        var oData = oContext.getObject();
        var year = oData.DocDate.substr(0, 4);
        var month = oData.DocDate.substr(4, 2);
        var day = oData.DocDate.substr(6, 2);

        // Create a new Date object
        var setNewDate = new Date(year, month - 1, day);
        var that = this;
        MessageBox.warning(
          "คุณแน่ใจที่จะ Cancel รายการ ItemNo:" + oData.ItemNo,
          {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            emphasizedAction: MessageBox.Action.OK,
            onClose: function (sAction) {
              if (sAction === "OK") {
                var cancelObj = {
                  Plant: oData.Plant,
                  // WorkCenter:,
                  ScheduledStart: formatDateInput.DateFormat2(setNewDate),
                  ProductionOrder: oData.Order,
                  TransactionType: oData.TransType,
                  Material: oData.Material,
                  ItemNo: oData.ItemNo,
                  OrderItem: oData.OrderItem,
                  Cancelled: true,
                };
                console.log(cancelObj);

                that._oModel.create(
                  "/CancelDocumentSet",
                  {
                    ItemSet: [cancelObj],
                  },
                  {
                    success: function (data) {
                      console.log(data.ItemSet.results);
                      Object.entries(data.ItemSet.results).forEach(
                        ([key, val]) => {
                          var type, msg, description;
                          if (val["Return"].Type === "S") {
                            type = MessageType.Success;
                            msg = "Successfully canceled";
                            description = val["Return"].Message;
                          } else if (val["Return"].Type === "E") {
                            type = MessageType.Warning;
                            msg = "Cancel failed.";
                            description = val["Return"].Message;
                          } else {
                            type = MessageType.None;
                            msg = "";
                            description = "";
                          }
                          var message = {
                            title: "ProductCode: " + val.Material,
                            subtitle: "ProductCode: " + val.Material,
                            type: type,
                            message: msg,
                            description: description,
                          };
                          getNotis.push(message);
                        }
                      );
                      that._handleRefresh(oModel);
                    },
                    error: function (error) {
                      console.error(error);
                    },
                  }
                );
              }
            },
          }
        );
      },
      _handleCancelApprove: function (oEvent) {
        var oTable = this.getView().byId("tableFlushing");
        var aSelectedItems = oTable.getSelectedItems();
        aSelectedItems.forEach(function (oItem) {});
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
      },
      _handlePost: async function (oEvent) {
        var getTable = this.getView().byId("tableFlushing");
        if (getTable.getSelectedItems().length === 0) {
          MessageBox.error("กรุณาเลือกรายการก่อน Send");
        } else {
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
        }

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
        var deleteTemp = [];
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("Flushing");
          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };
          if (oType == "Post") {
            copieObject.PostingDate = formatDateInput.DateFormat(PostDate);
            copieObject.Qty = copieObject.Qty.toString();
            copieObject.Actual = copieObject.Actual.toString();
            copieObject.MeterAfter = copieObject.MeterAfter.toString();
            copieObject.MeterBefore = copieObject.MeterBefore.toString();
            copieObject.ConvertQty = copieObject.ConvertQty.toString();
            copieObject.ParallelQty = copieObject.ParallelQty.toString();
            copieObject.VolumeObs = copieObject.VolumeObs.toString();
            copieObject.LossGainQty = copieObject.LossGainQty.toString();
            copieObject.EstimateQty = copieObject.EstimateQty.toString();
            copieObject.DipBefore = copieObject.DipBefore.toString();
            copieObject.DipAfter = copieObject.DipAfter.toString();
            copieObject.TempBefore = copieObject.TempBefore.toString();
            copieObject.TempAfter = copieObject.TempAfter.toString();
            copieObject.Density = copieObject.Density.toString();
            copieObject.DensityLast = copieObject.DensityLast.toString();
            copieObject.QtyObsBefore = copieObject.QtyObsBefore.toString();
            copieObject.QtyObsAfter = copieObject.QtyObsAfter.toString();
            if (copieObject.Material !== "") {
              if (copieObject.ItemNo !== "") {
                if (copieObject.GI == true) {
                  oMessage = {
                    title: "รายการ: " + copieObject.ItemNo,
                    subtitle: "",
                    type: MessageType.Warning,
                    message:
                      "ไม่สามารถโพสต์ได้เนื่องจากมีการนำรายการไปออกเอกสารแล้ว",
                    description:
                      "ไม่สามารถโพสต์ได้เนื่องจากมีการนำรายการไปออกเอกสารแล้ว",
                  };
                  getNotis.push(oMessage);
                } else if (parseFloat(copieObject.Qty) === 0) {
                  UpdateList.push(
                    that.doMessageboxAction(copieObject, oSelectedObject)
                  );
                } else {
                  if(copieObject.ParallelUoM && parseFloat(copieObject.ParallelQty) === 0){
                    console.log(true)
                      oMessage = {
                        title: "รายการ: " + copieObject.ItemNo,
                        subtitle: "",
                        type: MessageType.Error,
                        message:
                          "'No Parallel Qty' *Require for posting mat doc",
                        description:
                          "'No Parallel Qty' *Require for posting mat doc",
                      };
                   getNotis.push(oMessage);
                  }else{
                    delete copieObject.temp;
                    delete copieObject.CWM;
                    delete copieObject.BatchFlag;
                    delete copieObject.EditState;
                    if (oSelectedObject.temp === true) {
                      const indexTemp = ComponentTemp.findIndex(
                        (item) => item.ItemNo === oSelectedObject.ItemNo
                      );
                      ComponentTemp.splice(indexTemp, 1);
                      that._UpdateTemp(ComponentTemp);
                    }
                    UpdateList.push(copieObject);
                  }
             
                }
              }
            }
          } else if (oType == "Delete") {
            if (oSelectedObject.temp == true) {
              deleteTemp.push(oSelectedObject)

            } else {
              if (oSelectedObject.GI == true) {
                oMessage = {
                  title: "รายการ: " + oSelectedObject.ItemNo,
                  subtitle: "",
                  type: MessageType.Warning,
                  message: "ไม่สามารถลบได้เนื่องจากมีการนำไปออกเอกสารแล้ว",
                  description: "ไม่สามารถลบได้เนื่องจากมีการนำไปออกเอกสารแล้ว",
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
          } else if (oType == "Cancel") {
            // if (oSelectedObject.GI == true) {
            //   copieObject["GI_CANCEL"] = true;
            //   UpdateList.push(copieObject);
            // } else {
            // }
          }
        });

        if(deleteTemp.length === aSelectedItems.length){
          deleteTemp.forEach(function (oDelItemTemp, index) {
            var iIndexToRemove = ComponentTemp.findIndex(function (item) {
              return item === oDelItemTemp;
            });
  
            var iIndexToRemoveList = ComponentList.findIndex(function (
              item
            ) {
              return item === oDelItemTemp;
            });
            if (iIndexToRemove !== -1 && iIndexToRemoveList !== -1) {
              ComponentTemp.splice(iIndexToRemove, 1);
              oModel.setProperty("/ComponentTemp", ComponentTemp);
              ComponentList.splice(iIndexToRemoveList, 1);
              oModel.setProperty("/ComponentList", ComponentList);
  
              oMessage = {
                title: "รายการ: " + oDelItemTemp.ItemNo,
                subtitle: "",
                type: MessageType.Success,
                message: "ลบสำเร็จ",
                description:
                  "รายการ: " + oDelItemTemp.ItemNo + "ลบสำเร็จ",
              };
              getNotis.push(oMessage);
            }

          })
         
          that._UpdateTemp(ComponentTemp);

        }

        Promise.all(UpdateList)
          .then(async function (aData) {
            var postArray = aData.filter((element) => element !== null);
            console.log(postArray);

            if (postArray.length > 0) {
              //   console.log(true);
              var result = await that.createOdata(
                "ZPPE002LogSet",
                {
                  ItemSet: postArray,
                },
                oType
              );
              result.forEach((msg, index) => {
                getNotis.push(msg);
                if (postArray.length == index + 1) {
                  that._handleRefresh(oModel);
                  // that._refreshView("Refresh");
                }
              });
            } else {
              that._handleRefresh(oModel);
            }
          })
          .catch(function (err) {
            console.log(err);
          });

      },
      doMessageboxAction: function (item, oSelectedObject) {
        var oModel = this.getView().getModel("Flushing");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        return new Promise(function (resolve, reject) {
          sap.m.MessageBox.warning(
            "รายการ " +
              item.ItemNo +
              " ไม่ได้ระบุปริมาณ (Qty) ยืนยันการส่งหรือไม่?",
            {
              actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
              emphasizedAction: MessageBox.Action.OK,
              onClose: function (oAction) {
                if (oAction === sap.m.MessageBox.Action.OK) {
                  delete item.temp;
                  delete item.BatchFlag;
                  delete item.EditState;
                  delete item.CWM;
                  if (oSelectedObject.temp === true) {
                    const indexTemp = ComponentTemp.findIndex(
                      (item) => item.ItemNo === oSelectedObject.ItemNo
                    );
                    ComponentTemp.splice(indexTemp, 1);
                    that._UpdateTemp(ComponentTemp);
                  }
                  resolve(item); // or some other variable
                } else {
                  resolve(null);
                }
              },
            }
          );
        });
      },
      generateRunningItemNo: function (sModel, sType) {
        var highestItemNo = 0;
        var oModel = this.getView().getModel("Flushing");
        var getListItem = oModel.getProperty("/ComponentList");
        var listItem = getListItem;

        if (sType === "addNew") {
          var addList = sModel;
          listItem = listItem.concat(addList);
        }

        // var filteredMaterial = listItem.filter(
        //   (item) => item.Material === oMaterial
        // );
        listItem.forEach(function (obj) {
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
      _setFormatForm: function (oContext, sType, sInOut, sScreen, sIndex) {
        var result = FlushingForm.findFormName(sInOut, sScreen);
        var element, fContainer;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext, sType, sIndex);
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
      formatEnableRevert: function (sType) {
        var Enable;
        if (sType === "Edit") {
          Enable = false;
        } else {
          Enable = true;
        }
        return Enable;
      },
      FormatterEnabled: function (sMaterial) {
        if (sMaterial) {
          var oModel = this.getView().getModel("Flushing");
          var productCodeList = oModel.getProperty("/ProductCodeList");
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === sMaterial
          );

          var result;
          if (filteredProducts) {
            result = filteredProducts.BatchFlag;
          } else {
            result = false;
          }
          return result;
        }
      },
      calculateActual: function (
        Before,
        After,
        sMaterial,
        sScreenType,
        sInOut,
        sIndex,
        sType
      ) {
        // .toFixed(2)
        var sum = parseFloat(After) - parseFloat(Before);
        if (isNaN(sum)) {
          sum = 0;
        }
        sum = sum.toFixed(2);
        // var filtered = this.getCMW(sMaterial);
        // console.log(filtered);
        if (sInOut === false && sScreenType === "02") {
          this.upDateModel(sType, sIndex, "Actual", sum);
          this.upDateModel(sType, sIndex, "Qty", sum);
        }
        // Actual = sum;
        return sum;
      },
      convertObsBefore: async function (
        sLocation,
        sDensity,
        sTemp,
        sDip,
        sIndex,
        sType
      ) {
        var result = await this.convertObs(sLocation, sDensity, sTemp, sDip);

        this.upDateModel(sType, sIndex, "QtyObsBefore", result);
        // if (typeof this.oBatchDialog !== "undefined") {
        //   var batchDialogModel = this.oBatchDialog.getModel();

        //   batchDialogModel.setProperty("/QtyObsBefore", result);
        // }
        return result;
      },
      convertObsAfter: async function (
        sLocation,
        sDensity,
        sTemp,
        sDip,
        sIndex,
        sType
      ) {
        var result = await this.convertObs(sLocation, sDensity, sTemp, sDip);
        this.upDateModel(sType, sIndex, "QtyObsAfter", result);
        // if (typeof this.oBatchDialog !== "undefined") {
        //   var batchDialogModel = this.oBatchDialog.getModel();

        //   batchDialogModel.setProperty("/QtyObsAfter", result);
        // }
        return result;
      },
      convertVolumnObs: async function (
        sLocation,
        sDensity,
        TempBefore,
        TempAfter,
        DipBefore,
        DipAfter,
        sIndex,
        sType
      ) {
        var before = await this.convertObs(
          sLocation,
          sDensity,
          TempBefore,
          DipBefore
        );
        var after = await this.convertObs(
          sLocation,
          sDensity,
          TempAfter,
          DipAfter
        );
    
        var result;

        if (parseFloat(before) === 0) {
          result = parseFloat(after);
        } else {
          result = parseFloat(before) - parseFloat(after);
        }
        this.upDateModel(sType, sIndex, "Qty", result);
        // if (typeof this.oBatchDialog !== "undefined") {
        //   var batchDialogModel = this.oBatchDialog.getModel();

        //   batchDialogModel.setProperty("/Qty", result);
        // }

        return result;
      },
      convertObs: async function (sLocation, sDensity, sTemp, sDip) {
        var API = encodeURIComponent(0 + "m");
        var DenSity = encodeURIComponent(sDensity + "m");
        var Temp = encodeURIComponent(sTemp + "m");
        var DipTankLevel = encodeURIComponent(sDip + "m");
        var getObs = new Promise((resolve, reject) => {
          var setPath =
            "/DipTankSet(StorageLocation='" +
            sLocation +
            "',DipTankLevel=" +
            DipTankLevel +
            ",API=" +
            API +
            ",Density15C=" +
            DenSity +
            ",TempDegree=" +
            Temp +
            ")";
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              console.log(setPath);
              console.log(oData);
              resolve(oData.VolumeObs);
            },
            error: (oError) => {
              console.log(oError);
              reject(0);
            },
          });
        });
        var result = await getObs;

        return result;
      },
      onChange: async function (oEvent) {
        //after > before
        // console.log(this._addBatchDialog);
        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var sNewValue = parseFloat(oEvent.getParameter("value"));
        var oBindingContext, BatchObj;
        if (this.oBatchDialog.getTitle() === "Edit") {
          BatchObj = inputControl.getModel().getProperty("/");
        } else {
          oBindingContext = inputControl.getBindingContext("dialog");
          BatchObj = oBindingContext.getProperty(oBindingContext.sPath);
          console.log(inputControl);
        }
        var BeforeModel = parseFloat(BatchObj.MeterBefore);
        var AfterModel = parseFloat(BatchObj.MeterAfter);
        if (BatchObj.InOut == false && BatchObj.ScreenType === "02") {
          if (getLabelText.includes("Before")) {
            if (parseFloat(AfterModel) >= sNewValue) {
              inputControl.setValueState("None");
            } else {
              inputControl.setValueStateText(
                "Before Used ต้องน้อยกว่า After Used"
              );
              inputControl.setValueState("Error");
            }
            // batchDialogModel.setProperty("/MeterAfter", sNewValue);
            // BatchObj.MeterBefore = sNewValue;
            // BatchObj.MeterAfter = BatchObj.MeterAfter;
          } else if (getLabelText.includes("After")) {
            if (parseFloat(BeforeModel) <= sNewValue) {
              inputControl.setValueState("None");
            } else {
              inputControl.setValueStateText(
                "After Used ต้องมากกว่า Before Used"
              );
              inputControl.setValueState("Error");
            }
            // BatchObj.MeterAfter = sNewValue;
            // BatchObj.MeterBefore = BatchObj.MeterBefore;
          }
        }
  
        else if (
          (BatchObj.InOut == true && BatchObj.ScreenType === "01") ||
          (BatchObj.InOut == false && BatchObj.ScreenType === "04")
        ) {
          if (getLabelText.includes("Qty")) {
            var setQty;
            if (BatchObj.Unit === "PC") {
              setQty = parseInt(sNewValue);
            } else {
              setQty = sNewValue;
            }

            BatchObj.Qty = setQty;

          }
        }
      },
      onSelectUom: function (oEvent, sContext,sIndex,sType) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        console.log(sContext.Material);
        // var filteredProducts = this.getCMW(sContext.Material);
        // console.log(filteredProducts);
        if (sContext.CWM === true) {
          // sContext.ParallelUoM = selectKey;
          this.upDateModel(sType, sIndex, "ParallelUoM", selectKey);
        } else {
          this.upDateModel(sType, sIndex, "ConvertUnit", selectKey);
          // sContext.ConvertUnit = selectKey;
        }
      },
      findLastBatch: async function (sProductCode, sPlant, sSloc) {
        var getLastBatch = new Promise((resolve, reject) => {
          var setPath =
            "/LastBatchSet(ProductCode='" +
            sProductCode +
            "',Plant='" +
            sPlant +
            "',StorageLocation='" +
            sSloc +
            "')";

          console.log(setPath);
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              console.log(oData);
              resolve(oData.Batch);
            },
            error: (oError) => {
              console.log(oError);
              reject("");
            },
          });
        });
        var setLastBatch = await getLastBatch;
        return setLastBatch;
      },
      findDensity: async function (Material, Plant, Batch) {
        if (Material) {
          var getDensity = new Promise((resolve, reject) => {
            var setPath =
              "/GetDensitySet(Material='" +
              Material +
              "',Plant='" +
              Plant +
              "',Batch='" +
              Batch +
              "')";
            console.log(setPath);
            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData);
                resolve(oData.Density);
              },
              error: (oError) => {
                console.log(oError);
                reject(0);
              },
            });
          });
          var Density = await getDensity;

          return Density;
        }
      },

      upDateModel: function (sType, sIndex, sField, sVal) {
        var getModel;
        if (sType === "addNew") {
          getModel = this.oBatchDialog.getModel("dialog");
          getModel.setProperty("/listItem/" + sIndex + "/" + sField, sVal);
          console.log(
            getModel.getProperty("/listItem/" + sIndex + "/" + sField)
          );
        } else if (sType === "Edit") {
          getModel = this.oBatchDialog.getModel();
          getModel.setProperty("/" + sField, sVal);
          console.log(getModel.getProperty("/" + sField));
        }
      },

      convertUom: async function (
        sPoCode,
        sPlant,
        sBatch,
        sUnitIn,
        sConvertUnit,
        sParallelUnit,
        sQty,
        sCWM,
        sIndex,
        sType

        // sIndex
      ) {
        var setUnitOut,
          setQtyOut = 0;
        // var filteredProducts = this.getCMW(sPoCode);

        if (sCWM === true) {
          setUnitOut = sParallelUnit;
        } else {
          setUnitOut = sConvertUnit;
        }

        // console.log(setUnitOut);
        if (setUnitOut) {
          var encodedsQty = encodeURIComponent(sQty + "m");
          var TempDegree = encodeURIComponent(0 + "m");
          var Den = encodeURIComponent(0 + "m");
          var getConvertQty = new Promise((resolve, reject) => {
            var setPath =
              "/ConvertUoMSet(ProductCode='" +
              sPoCode +
              "',Plant='" +
              sPlant +
              "',Batch='" +
              sBatch +
              "',UoMIn='" +
              sUnitIn +
              "',UoMOut='" +
              setUnitOut +
              "',QuantityIn=" +
              encodedsQty +
              ",TempDegree=" +
              TempDegree +
              ",Density=" +
              Den +
              ")";
            console.log(setPath);

            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData);
                resolve(oData.QuantityOut);
              },
              error: (oError) => {
                console.log(oError);
                reject(0);
              },
            });
          });
          var setQtyOut = await getConvertQty;
          if (sCWM === true) {
            this.upDateModel(sType, sIndex, "ParallelQty", setQtyOut);
          } else {
            this.upDateModel(sType, sIndex, "ConvertQty", setQtyOut);
          }
        }
        return setQtyOut;
      },
      DisplayConvertUnit: function (sCWM, sParallelUnit, sConvertUnit) {
        console.log(sCWM);
        if (sCWM) {
          var setUnitOut;
          if (sCWM === true) {
            setUnitOut = sParallelUnit;
          } else {
            setUnitOut = sConvertUnit;
          }
          console.log(setUnitOut);
          return setUnitOut;
        }
      },
      formatterConvertUnit: function (sCWM, sConvertUnit, sParallelUnit) {
        // var filteredProducts = this.getCMW(sMaterial);
        var setUnitUnitOut;
        // if (filteredProducts) {
        if (sCWM === true) {
          setUnitUnitOut = sParallelUnit;
        } else {
          setUnitUnitOut = sConvertUnit;
        }
        // }

        return setUnitUnitOut;
      },
      formatterConverQty: function (sCWM, sConvertQty, sParallelQty) {
        // var filteredProducts = this.getCMW(sMaterial);
        var setUnitQtyOut;
        // if (filteredProducts) {
        if (sCWM === true) {
          setUnitQtyOut = sParallelQty;
        } else {
          setUnitQtyOut = sConvertQty;
        }
        // }

        return setUnitQtyOut;
      },
      _detectBidingID: function (oValForm, oContext, sType, sIndex) {
        var result, oInputHelp;
        var setFlexBox = new sap.m.FlexBox({
          alignItems: "Center",
          justifyContent: "SpaceBetween",
        });

        switch (oValForm.valueID) {
          case "Material":
            oInputHelp = new Input({
              enabled: this.formatEnableRevert(sType),
              showValueHelp: true,
              // valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "Flushing>/ProductCodeList",
                template: new sap.ui.core.Item({
                  text: "{Flushing>ProductCode}",
                }),
              },
              suggest: this.onSuggestMaterial.bind(this),
              valueHelpRequest: function (oEvent) {
                this.onValueHelpProductCode(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Material"),
                formatter: function (sValue) {
                  if (sValue) {
                    sValue = sValue.replace(/^0+/, "");
                  }
                  return sValue;
                },
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggestionItemSelected: this.onChangeMaterial.bind(this),
              liveChange: this.onChangeMaterial.bind(this),
            });

            var setSwitch = new sap.m.Switch({
              enabled: false,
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
            var setSuggest;
            if (oContext.InOut === true) {
              setSuggest = {
                path: "Flushing>/StorageListGR",
                template: new sap.ui.core.Item({
                  text: "{Flushing>StorageLocation}",
                }),
              };
            } else if (oContext.InOut === false) {
              setSuggest = {
                path: "Flushing>/StorageList",
                template: new sap.ui.core.Item({
                  text: "{Flushing>StorageLocation}",
                }),
              };
            }

            oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: setSuggest,
              suggest: this.onSuggestLocation.bind(this),
              valueHelpRequest: function (oEvent) {
                this.onValueHelpStorage(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Location"),
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggestionItemSelected: this.onChangeSloc.bind(this),
              liveChange: this.onChangeSloc.bind(this),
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
              enabled: {
                parts: [
                  {
                    path: this.formatPath(sType, "Material"),
                  },
                ],
                formatter: this.FormatterEnabled.bind(this),
              },
              showValueHelp: true,
              // valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "Flushing>/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{Flushing>Batch}",
                }),
              },
              suggest: this.onSuggestBatch.bind(this),

              valueHelpRequest: function (oEvent) {
                this.onValueHelpBatchNo(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Batch"),
              },
              // valueLiveUpdate: true,
              showClearIcon: true,
              suggestionItemSelected: this.onChangeBatch.bind(this),
              liveChange: this.onChangeBatch.bind(this),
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
                  valueLiveUpdate: true,
                  type: "Number",
                  enabled: true,
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S4",
                  }), 
                  // description: { path: this.formatPath(sType, "Unit") },
                  // fieldWidth: "60%",
                }),
                new sap.m.Select({
                  layoutData: new GridData({
                  span: "XL1 L2 M2 S4",
                  }),
                  selectedKey: { path: this.formatPath(sType, "Unit") },
                  // change: this.onSelectUom.bind(this),
                  items: {
                  path: "Flushing>/unitList",
                  template: new sap.ui.core.Item({
                    key: "{Flushing>UoM}",
                    text: "{Flushing>UoM}",
                  }),
                  },
                })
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
              fields: [
                new Input({
                  value: {
                    parts: [
                      {
                        path: this.formatPath(sType, "Material"),
                      },
                      {
                        path: this.formatPath(sType, "Plant"),
                      },
                      {
                        path: this.formatPath(sType, "Batch"),
                      },
                      {
                        path: this.formatPath(sType, "Unit"),
                      },
                      {
                        path: this.formatPath(sType, "ConvertUnit"),
                      },
                      {
                        path: this.formatPath(sType, "ParallelUoM"),
                      },
                      {
                        path: this.formatPath(sType, "Qty"),
                      },
                      {
                        path: this.formatPath(sType, "CWM"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],
                    formatter: this.convertUom.bind(this),
                  },
                  valueLiveUpdate: true,
                  enabled: false,
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S4",
                  }),
                }),
                new sap.m.Select({
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S4",
                  }),
                  change: function (oEvent) {
                    this.onSelectUom(oEvent,oContext,sIndex, sType);
                  }.bind(this),
                  selectedKey: {
                    parts: [
                      { path: this.formatPath(sType, "CWM") },
                      { path: this.formatPath(sType, "ParallelUoM") },
                      { path: this.formatPath(sType, "ConvertUnit") },
                    ],
                    formatter: this.DisplayConvertUnit.bind(this),
                  },
                  items: {
                    path: "Flushing>/unitList",
                    template: new sap.ui.core.Item({
                      key: "{Flushing>UoM}",
                      text: "{Flushing>UoM}",
                    }),
                  },
                  enabled: true,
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
                  value: {
                    path: this.formatPath(sType, "MeterBefore"),
                  },
                  valueLiveUpdate: true,
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  // description: "KG",
                  // fieldWidth: "60%",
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
                  valueLiveUpdate: true,
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  // description: "KG",
                  // fieldWidth: "60%",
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
                    parts: [
                      {
                        path: this.formatPath(sType, "MeterBefore"),
                      },
                      {
                        path: this.formatPath(sType, "MeterAfter"),
                      },
                      {
                        path: this.formatPath(sType, "Material"),
                      },
                      {
                        path: this.formatPath(sType, "ScreenType"),
                      },
                      {
                        path: this.formatPath(sType, "InOut"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],
                    formatter: this.calculateActual.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: { path: this.formatPath(sType, "Unit") },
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
                    path: this.formatPath(sType, "DensityLast"),
                  },
                  editable: true,
                }),
              ],
            });
            break;
          case "DipBefore":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: this.formatPath(sType, "DipBefore"),
                  },
                  valueLiveUpdate: true,
                  // liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  description: "mm",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "DipAfter":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: this.formatPath(sType, "DipAfter"),
                  },
                  valueLiveUpdate: true,
                  // liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  description: "mm",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "TempBefore":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: this.formatPath(sType, "TempBefore"),
                  },
                  valueLiveUpdate: true,
                  // liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  description: "C",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "TempAfter":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: this.formatPath(sType, "TempAfter"),
                  },
                  valueLiveUpdate: true,
                  // liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  description: "C",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "LastBatch":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "LastBatch"),
                  },
                  enabled: false,
                }),
              ],
              valueLiveUpdate: true,
            });
            break;

          case "QtyObsBefore":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      {
                        path: this.formatPath(sType, "Location"),
                      },
                      {
                        path: this.formatPath(sType, "DensityLast"),
                      },
                      {
                        path: this.formatPath(sType, "TempBefore"),
                      },
                      {
                        path: this.formatPath(sType, "DipBefore"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],
                    formatter: this.convertObsBefore.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: { path: this.formatPath(sType, "Unit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "QtyObsAfter":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      {
                        path: this.formatPath(sType, "Location"),
                      },
                      {
                        path: this.formatPath(sType, "DensityLast"),
                      },
                      {
                        path: this.formatPath(sType, "TempAfter"),
                      },
                      {
                        path: this.formatPath(sType, "DipAfter"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],
                    formatter: this.convertObsAfter.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: { path: this.formatPath(sType, "Unit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;

          case "VolumeObs":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      {
                        path: this.formatPath(sType, "Location"),
                      },
                      {
                        path: this.formatPath(sType, "DensityLast"),
                      },
                      {
                        path: this.formatPath(sType, "TempBefore"),
                      },
                      {
                        path: this.formatPath(sType, "TempAfter"),
                      },
                      {
                        path: this.formatPath(sType, "DipBefore"),
                      },
                      {
                        path: this.formatPath(sType, "DipAfter"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],
                    formatter: this.convertVolumnObs.bind(this),
                  },
                  valueLiveUpdate: true,
                  enabled: false,
                  description: { path: this.formatPath(sType, "Unit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "EstimateQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "EstimateQty"),
                  },
                  enabled: false,
                }),
              ],
            });
            break;
          case "LossGainQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "LossGainQty"),
                  },
                  enabled: false,
                }),
              ],
            });
            break;
          case "LossGainPercent":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "LossGainPercent"),
                  },
                  enabled: false,
                }),
              ],
            });
            break;
            case "ReasonMovent":
              result = new FormElement({
                label: new Label({
                  text: oValForm.label,
                }),
                fields: [
                  // new sap.m.CheckBox({
                  //   selected: {
                  //     path: this.formatPath(sType, "ReasonOfMvt"),
                  //     formatter: this.selectReasonMovent.bind(this),
                  //   },
                  //   select:this.selectReasonMvt.bind(this),
                  //   enabled: true,
                  // }),
                  new sap.m.Select({
                    selectedKey:{
                      path: this.formatPath(sType, "ReasonOfMvt"),
                    },
                    // change: this.samplingSelect.bind(this),
                    items:{
                      path: "Flushing>/ReasonMovement",
                      template: new sap.ui.core.Item({
                        key: "{Flushing>ReasonMvt}",
                        text: "{Flushing>ReasonMvtDesc}",
                      })
                    },
                    enabled: true,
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
