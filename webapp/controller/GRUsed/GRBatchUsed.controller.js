sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/ui/core/Fragment",
    "zppe0021/controller/GR/component/GRForm",
    "sap/ui/model/Sorter",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/m/Column",
    "sap/tnt/InfoLabel",
    "sap/m/MessageBox",
    "sap/ui/layout/GridData",
    "zppe0021/baseController/formatValue",
    "zppe0021/baseController/baseController",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Label,
    Text,
    Input,
    FormContainer,
    FormElement,
    Fragment,
    GRForm,
    Sorter,
    library,
    Message,
    Column,
    InfoLabel,
    MessageBox,
    GridData,
    formatValue,
    callFunction
  ) {
    "use strict";
    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.GRUsed.GRBatchUsed", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          GRUsed: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageListGR: [],
          BatchHelpList: [],
          messageNoti: [],
          unitList: [],
        });

        this.getView().setModel(oModel, "GRBatchUsed");
        this.oRouter
          .getRoute("RouteGRBatchUsed")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();
        this._StroageDialog = Fragment.load({
          id: this.createId("filterStroage"),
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

        this._addBatchDialog = Fragment.load({
          id: this.createId("addBatchDialog"),
          name: "zppe0021.view.fragment.addBatch",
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
        this._PlantId = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ObjModel");

        this._POModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

        this._TempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel").GRUsed;

        this.haveReqQty =
          parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;
        this._onClearMsg();
        this._refreshView("Init");
      },
      _refreshView: function (sType) {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableGRBatchUsed");
        this.getTable.setBusy(true);
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();

        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);

        // var defaultBatch = {
        //   Actual: "0.000",
        //   BOM: this.haveReqQty,
        //   Batch: this._POModel.BatchNo,
        //   DeleteFlag: false,
        //   Density: "0.000",
        //   DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
        //   // GI: false,
        //   GI: false,
        //   GI_CANCEL: false,
        //   GainLoss: "0.000",
        //   ItemNo: this.generateRunningItemNo(
        //     oModel.getProperty("/ComponentList")
        //   ),
        //   ItemText: "",
        //   Location: "",
        //   MRPController: this._PassDB.MRPController,
        //   Material: this._PCId,
        //   MeterAfter: "0000000000",
        //   MeterBefore: "0000000000",
        //   NetQty: "0.000",
        //   Order: this._POId,
        //   PartFull: "0.000",
        //   Plant: this._PlantId,
        //   PostingDate: "00000000",
        //   Qty: "0.000",
        //   Size: "0.000",
        //   Temperature: "0.00",
        //   TransType: "05",
        //   Unit: this._PassDB.Unit,
        //   OrderType: this._POModel.OrderType,
        //   ProdnSup: this._PassDB.ProdnSup,
        //   MatGrp: this._PassDB.MatGrp,
        //   ScreenType: this._detectScreenType(),
        //   ReqQty: this._PassDB.RequirementQty,
        //   WithdrawQty: "0.000",
        //   EmptyTank: false,
        //   DL: "",
        //   DipBefore: "0.000",
        //   DipAfter: "0.000",
        //   TempBefore: "0.000",
        //   TempAfter: "0.000",
        //   LastBatch: "",
        //   EstimateQty: "0.000",
        //   LossGainQty: "0.000",
        //   LossGainPercent: "0.000",
        //   ConvertQty: "0.000",
        //   ConvertUnit: "",
        //   VolumeObs: "0.000",
        //   ParallelQty: "0.000",
        //   ParallelUoM: "",
        //   CancelConfirm: false,
        //   OrderItem: this._PassDB.OrderItem,
        //   temp: true,
        // };

        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "05"),
          new Filter("Material", "EQ", this._PCId),
          new Filter("OrderItem", "EQ", this._PassDB.OrderItem),
        ];
        var filterHelpBatch = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
          new Filter("Batch", "NE", "DAMAGE"),
        ];
        var filterSloc = [
          new Filter("Plant", "EQ", this._PlantId),
          // new Filter("ProductCode", "EQ", this._PCId),
          // new Filter("UoM", "NotStartsWith", "*"),
        ];
        // this._POModel.BatchNo
        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterHelpBatch);
        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);
        var getStorageList = this.fetchOdata("BatchHelpSet", filterSloc);

        var getStockList = this.fetchOdata("StockHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
          // new Filter("ProductCode", "EQ", this._PCId),
        ]);
        var setSlocHelp = this.fetchOdata("SlocHelpSet", filterSloc);
        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PCId),
        ]);
        // if (this._PassDB.BatchFlag == true) {
        //   setSlocHelp = getStorageList;
        // } else {
        //   setSlocHelp = getStockList;
        // }

        var oDataPromises = [
          setSlocHelp,
          getBatchHelpList,
          getProductList,
          getUnit,
          getOdata,
        ];
        var getStorageList = this.fetchOdata("SlocHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);

        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        console.log(this._TempModel.GRUsed);
        Promise.all(oDataPromises)
          .then(function (results) {
            //sloc
            var sLocDB = results[0].results;

            oModel.setProperty("/StorageListGR", sLocDB);
            var TableFilterStroage = Fragment.byId(
              that.createId("filterStroage"),
              "StorageLocationDialogGR"
            );
            TableFilterStroage.setModel(oModel);
            ///batch
            var batchDB = results[1].results;
            oModel.setProperty("/BatchHelpList", [...batchDB]);

            var TableFilterBatch = Fragment.byId(
              that.createId("filterBatch"),
              "BatchNoDialog"
            );
            TableFilterBatch.setModel(oModel);
            //Material
            var ProductCodeDB = results[2].results;
            oModel.setProperty("/ProductCodeList", [...ProductCodeDB]);

            //Unit
            var oDataUnit = results[3].results;

            const uniqueArray = that.removeDuplicateObjects(oDataUnit);
            // uniqueArray.push(noSelcetObject);
            oModel.setProperty("/unitList", uniqueArray);

            //DB
            var oDataDB = results[4].results;
            console.log(oDataDB);

            that.getTable.setBusy(false);
            // if (that.haveReqQty === true) {
            //   if (defaultBatch.Batch !== "") {
            //     var getBatch = [...oDataDB].filter(function (obj) {
            //       return (
            //         obj.DeleteFlag === false && obj.Batch === defaultBatch.Batch
            //       );
            //     });
            //     if (getBatch.length === 0) {
            //       var filterBatch = [...batchDB].find(function (obj) {
            //         return obj.Batch === defaultBatch.Batch;
            //       });
            //       if (filterBatch) {
            //         defaultBatch.Location = filterBatch.StorageLocation;
            //       }
            //       var productCodeList = oModel.getProperty("/ProductCodeList");
            //       if (filterBatch !== undefined) {
            //         var filteredProducts = productCodeList.find(
            //           (product) =>
            //             product.ProductCode === filterBatch.ProductCode
            //         );
            //         defaultBatch.ProdnSup = filteredProducts.ProdnSup;
            //         defaultBatch.MatGrp = filteredProducts.MatGrp;
            //         var foundObject = ComponentTemp.find(function (obj) {
            //           return Object.keys(defaultBatch).every(function (key) {
            //             return obj[key] === defaultBatch[key];
            //           });
            //         });

            //         var setConvertUnit = oDataUnit.find(
            //           (obj) => obj.UoM !== defaultBatch.Unit
            //         );
            //         var setUnit;
            //         if (setConvertUnit) {
            //           setUnit = setConvertUnit.UoM;
            //         } else {
            //           setUnit = defaultBatch.Unit;
            //         }

            //         var setParallelUoM, ConvertUnit;
            //         if (that._PassDB.CWM === true) {
            //           setParallelUoM = setUnit;
            //           ConvertUnit = "";
            //         } else {
            //           setParallelUoM = "";
            //           ConvertUnit = setUnit;
            //         }
            //         defaultBatch.ParallelUoM = setParallelUoM;
            //         defaultBatch.ConvertUnit = ConvertUnit;

            //         if (foundObject) {
            //         } else {
            //           ComponentTemp.push(defaultBatch);
            //         }
            //       }
            //     }
            //   }
            // }
            var Order = that._POId,
              Material = that._PCId,
              filterTemp = ComponentTemp.filter(function (component) {
                return (
                  component.Order === Order && component.Material === Material
                );
              });
            var addTempToDataCopie = [...oDataDB].concat([...filterTemp]);
            oModel.setProperty("/PO", that._POId);
            oModel.setProperty("/GRUsed", that._PassDB);
            oModel.setProperty("/ComponentList", addTempToDataCopie);
            console.log(oDataDB);
            var getSelectedIcontab = that.getView().byId("ScreenType");
            if (sType === "Init") {
              console.log(true);

              that._setBidingForm(getSelectedIcontab.getSelectedKey());
            }
          })
          .catch(function (error) {
            MessageBox.error(error);
            console.error(error);
            // Handle error if any of the OData requests fail
          });

        // getStorageList
        //   .then(
        //     function (data) {
        //       var oDataCopie = [...data.results];

        //       oModel.setProperty("/StorageList", oDataCopie);
        //       var TableFilterStroage = Fragment.byId(
        //         this.createId("filterStroage"),
        //         "StorageLocationDialog"
        //       );

        //       TableFilterStroage.setModel(oModel);
        //     }.bind(this)
        //   )
        //   .catch(function (oError) {
        //     MessageBox.error(oError);
        //     console.error(oError);
        //   });

        // var getUnit = this.fetchOdata("MatAddUoMSet", [
        //   new Filter("Material", "EQ", this._PCId),
        // ]);
        // getUnit
        //   .then(
        //     function (data) {
        //       var oDataCopie = [...data.results];
        //       // var noSelcetObject = { Material: "", UoM: "", UoMText: "" };
        //       const uniqueArray = this.removeDuplicateObjects(oDataCopie);
        //       // uniqueArray.push(noSelcetObject);
        //       oModel.setProperty("/unitList", uniqueArray);
        //     }.bind(this)
        //   )
        //   .catch(function (oError) {
        //     console.log(oError);
        //   });
      },

      removeDuplicateObjects: function (arr) {
        return arr.filter((obj, index, self) => {
          return index === self.findIndex((o) => o.UoM === obj.UoM);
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
        } else if (oType === "Cancel") {
          msg = "CancelGI";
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
      onSelectMRP: function (oEvent) {
        var getMRP = oEvent.getParameters("key");
        this._setBidingForm(getMRP.selectedKey);
      },
      _UpdateTemp: function (sTenp) {
        var tempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel");

        jQuery.sap.storage(jQuery.sap.storage.Type.local).put("TempModel", {
          GI: tempModel.GI,
          GR: tempModel.GR,
          GRUsed: sTenp,
          Flushing: tempModel.Flushing,
          TimeCon: tempModel.TimeCon,
        });
      },

      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },
      FormatCostCenter: function (sVal) {
        var result = sVal.replace(/^0+/, "");
        return result;
      },
      onSelectionChange: function (oEvent) {
        var oTable = oEvent.getSource();
        var aSelectedItems = oTable.getSelectedItems();
        aSelectedItems.forEach(function (oSelectedItem) {
          var oContext = oSelectedItem.getBindingContext("GRBatchUsed");
          var getApprove = oContext.getProperty("GI");
          if (getApprove == true) {
            oSelectedItem.setSelected(false);
          }
        });
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GRBatchUsed");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        var getApprove = oCell.getProperty("GI");
        if (getApprove == true) {
          MessageBox.warning(
            "รายการนี้มีการนำไปออกเอกสารแล้วไม่สารมารถแก้ไขได้"
          );
        } else {
          var getFormat = this._setFormatForm(oCell.getObject(), "Edit", oCell.getProperty("ScreenType"), 0);

          var oDialogModel = new JSONModel({ ...oCell.getObject() });

          batchForm.removeAllFormContainers();
          var fContainer;
          Object.entries(getFormat).forEach(([key, val]) => {
            if (val.header == false) {
              fContainer = new FormContainer({
                formElements: val.element,
              });
            } else {
              fContainer = new FormContainer({
                title: val.header,
                formElements: val.element,
              });
            }

            batchForm.addFormContainer(fContainer);
          });
          this._BatchDialog.then(
            function (oDialog) {
              this.oBatchDialog = oDialog;
              oDialog.setModel(oDialogModel);
              oDialog.setModel(oCell.sPath, "Path");
              oDialog.setTitle("ItemNo:" + oCell.getProperty("ItemNo"));
              oDialog.open();
            }.bind(this)
          );
        }
      },
      _onSaveBatchchange: function (event) {
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        this._checkValidate(batchForm, "Edit");
      },
      _onCancelBatchchange: function (sEvent) {
        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.refresh(true);
        this.oBatchDialog.close();
      },
      _detectScreenType: function () {
        var result = "";
        var getSelectKey = this.getView().byId("ScreenType").getSelectedKey();
        result = getSelectKey;

        return result;
      },
      _BlankBatch: function (sType, sModel) {
        //itemNo:

        //screenType this._detectScreenType()
        var defaultBatch = {
          Actual: "0.000",
          BOM: this.haveReqQty,
          Batch: "",
          DeleteFlag: false,
          Density: "0.000",
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
          GI: false,
          GI_CANCEL: false,
          CancelConfirm: false,
          GainLoss: "0.000",
          ItemNo: this.generateRunningItemNo(sModel.getProperty("/ComponentList")),
          ItemText: "",
          Location: "",
          MRPController: this._PassDB.MRPController,
          Material: this._PCId,
          MeterAfter: "0000000000",
          MeterBefore: "0000000000",
          NetQty: "0.000",
          Order: this._POId,
          PartFull: "0.000",
          Plant: this._PlantId,
          PostingDate: "00000000",
          Qty: "0.000",
          Size: "0.000",
          Temperature: "0.00",
          TransType: "05",
          Unit: this._PassDB.Unit,
          BaseUnit: this._PassDB.Unit,
          OrderType: this._POModel.OrderType,
          ProdnSup: this._PassDB.ProdnSup,
          MatGrp: this._PassDB.MatGrp,
          ScreenType: "",
          ReqQty: this._PassDB.RequirementQty,
          WithdrawQty: "0.000",
          EmptyTank: false,
          DL: "",
          DipBefore: "0.000",
          DipAfter: "0.000",
          TempBefore: "0.000",
          TempAfter: "0.000",
          LastBatch: "",
          EstimateQty: "0.000",
          LossGainQty: "0.000",
          LossGainPercent: "0.000",
          ConvertQty: "0.000",
          ConvertUnit: "",
          VolumeObs: "0.000",
          ParallelQty: "0.000",
          ParallelUoM: "",
          OrderItem: this._PassDB.OrderItem,
          ReasonMvt: "",
          SelectUnit: this._PassDB.Unit,
          temp: true,
        };
        return { ...defaultBatch }
      },
      _onAddBatch: async function () {
        var oModel = this.getView().getModel("GRBatchUsed");
        var newBatch = this._BlankBatch("AddNew", oModel);
        // var aComponentList = oModel.getProperty("/ComponentTemp");
        // var getListItem = oModel.getProperty("/ComponentList");
        // var UnitList = oModel.getProperty("/unitList");
        // var setConvertUnit = UnitList.find(
        //   (obj) => obj.UoM !== this._PassDB.Unit
        // );
        // var setUnit;
        // if (setConvertUnit) {
        //   setUnit = setConvertUnit.UoM;
        // } else {
        //   setUnit = this._PassDB.Unit;
        // }

        // var setParallelUoM, ConvertUnit;
        // if (this._PassDB.CWM === true) {
        //   setParallelUoM = setUnit;
        //   ConvertUnit = "";
        // } else {
        //   setParallelUoM = "";
        //   ConvertUnit = setUnit;
        // }

        // var newBatch = {
        //   Actual: "0.000",
        //   BOM: this.haveReqQty,
        //   Batch: "",
        //   DeleteFlag: false,
        //   Density: "0.000",
        //   DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
        //   GI: false,
        //   GI_CANCEL: false,
        //   GainLoss: "0.000",
        //   ItemNo: this.generateRunningItemNo(getListItem),
        //   ItemText: "",
        //   Location: "",
        //   MRPController: this._PassDB.MRPController,
        //   Material: this._PCId,
        //   MeterAfter: "0000000000",
        //   MeterBefore: "0000000000",
        //   NetQty: "0.000",
        //   Order: this._POId,
        //   PartFull: "0.000",
        //   Plant: this._PlantId,
        //   PostingDate: "00000000",
        //   Qty: "0.000",
        //   Size: "0.000",
        //   Temperature: "0.00",
        //   TransType: "05",
        //   OrderType: this._POModel.OrderType,
        //   ProdnSup: this._PassDB.ProdnSup,
        //   MatGrp: this._PassDB.MatGrp,
        //   Unit: this._PassDB.Unit,
        //   BaseUnit: this._PassDB.Unit,
        //   ScreenType: this._detectScreenType(),
        //   ReqQty: this._PassDB.RequirementQty,
        //   WithdrawQty: "0.000",
        //   EmptyTank: false,
        //   DL: "",
        //   DipBefore: "0.000",
        //   DipAfter: "0.000",
        //   TempBefore: "0.000",
        //   TempAfter: "0.000",
        //   LastBatch: "",
        //   EstimateQty: "0.000",
        //   LossGainQty: "0.000",
        //   LossGainPercent: "0.000",
        //   VolumeObs: "0.000",
        //   ConvertQty: "0.000",
        //   ConvertUnit: ConvertUnit,
        //   ParallelQty: "0.000",
        //   ParallelUoM: setParallelUoM,
        //   CancelConfirm: false,
        //   OrderItem: this._PassDB.OrderItem,
        //   temp: true,
        // };
        var batchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );

        var getFormat = this._setFormatForm(newBatch, "addNew", newBatch.ScreenType, 0);

        var oDialogModel = new JSONModel(newBatch);
        batchForm.removeAllFormContainers();
        var fContainer;

        Object.entries(getFormat).forEach(([key, val]) => {
          if (val.header == false) {
            fContainer = new FormContainer({
              formElements: val.element,
            });
          } else {
            fContainer = new FormContainer({
              title: val.header,
              formElements: val.element,
            });
          }

          batchForm.addFormContainer(fContainer);
        });

        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.open();
          }.bind(this)
        );
      },
      _onAddNewBatch: function (oEvent) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );
        this._checkValidate(AddbatchForm, "New");
      },
      _checkValidate: async function (sForm, sType) {
        var addBatchModel = this.oBatchDialog.getModel();
        var BatchObj = addBatchModel.getObject("/");
        BatchObj.Qty = parseFloat(BatchObj.Qty);
        var oModel = this.getView().getModel("GRBatchUsed");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var checkValidate = [];
        var StroageLocation = this._FormElement(sForm, 0, 0);
        var BatchNo = this._FormElement(sForm, 0, 1);
        var Qty = this._FormElement(sForm, 0, 3);

        if (this._PassDB.BatchFlag == true) {
          if (BatchObj.Batch !== "") {
            BatchNo.setValueState("None");
            checkValidate.push(true);
          } else {
            BatchNo.setValueState("Error");
            BatchNo.setValueStateText("โปรดระบุ Batch No.");
            checkValidate.push(false);
          }
        }

        if (BatchObj.Location !== "") {
          StroageLocation.setValueState("None");
          checkValidate.push(true);
        } else {
          StroageLocation.setValueState("Error");
          StroageLocation.setValueStateText("โปรดระบุ Storage Location");
          checkValidate.push(false);
        }

        if (this._detectScreenType === "01") {
          if (isNaN(BatchObj.Qty) || BatchObj.Qty === 0) {
            Qty.setValueState("Error");
            Qty.setValueStateText("โปรดระบุ Receipt Qty");
            checkValidate.push(false);
          } else {
            Qty.setValueState("None");
            checkValidate.push(true);
          }
        }

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          this.oBatchDialog.setBusy(true);
          var getConvertQty, setUnitOut, setBatch;

          if (BatchObj.ScreenType === "02") {
            setBatch = BatchObj.LastBatch;

            BatchObj.QtyObsBefore = await this.convertObsBefore(
              BatchObj.Location,
              BatchObj.Density,
              BatchObj.TempBefore,
              BatchObj.DipBefore
            );

            BatchObj.QtyObsAfter = await this.convertObsAfter(
              BatchObj.Location,
              BatchObj.Density,
              BatchObj.TempAfter,
              BatchObj.TempAfter
            );

            BatchObj.Qty = await this.convertVolumnObs(
              BatchObj.Location,
              BatchObj.Density,
              BatchObj.TempBefore,
              BatchObj.TempAfter,
              BatchObj.DipBefore,
              BatchObj.TempAfter
            );
          } else {
            setBatch = BatchObj.Batch;
          }

          if (this._PassDB.CWM === true) {
            setUnitOut = BatchObj.ParallelUoM;
            getConvertQty = await this.convertUom(
              BatchObj.Material,
              BatchObj.Plant,
              setBatch,
              BatchObj.Unit,
              setUnitOut,
              BatchObj.Qty
            );

            BatchObj.ParallelQty = getConvertQty;
          } else {
            setUnitOut = BatchObj.ConvertUnit;
            BatchObj.ConvertQty = await this.convertUom(
              BatchObj.Material,
              BatchObj.Plant,
              setBatch,
              BatchObj.Unit,
              setUnitOut,
              BatchObj.Qty
            );
          }

          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            var oModel = this.getView().getModel("GRBatchUsed");
            BatchObj["EditState"] = true;

            oModel.setProperty(getPath, BatchObj);

            oModel.refresh(true);
            this.oBatchDialog.setBusy(false);
            this.oBatchDialog.close();
          } else if (sType === "New") {
            // BatchObj.Actual = BatchObj.Qty;
            ComponentList.push(BatchObj);
            ComponentTemp.push(BatchObj);
            this._UpdateTemp(ComponentTemp);

            oModel.refresh(true);
            this.oBatchDialog.setBusy(false);
            this.oBatchDialog.close();
          }
        }
      },
      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },

      _FormElement: function (SForm, sIndex1, sIndex2) {
        // console.log(batchForm.getAggregation("formContainers"));
        var feildElement = SForm.getAggregation("formContainers")
        [sIndex1].getAggregation("formElements")
        [sIndex2].getAggregation("fields")[0];
        return feildElement;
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

      _setBidingForm: function (sMRP) {
        var oTable = this.getView().byId("tableGRBatchUsed");
        oTable.removeAllColumns();
        var getColumns = this.createColumnTable("Column", sMRP);
        Object.entries(getColumns).forEach(([key, value]) => {
          oTable.addColumn(value);
        });
        var getRows = this.createColumnTable("Row", sMRP);
        oTable.bindAggregation("items", {
          path: "GRBatchUsed>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: "DetailAndActive",
            detailPress: this._onItemPress.bind(this),
            cells: getRows,

            highlight: {
              parts: [
                {
                  path: "GRBatchUsed>GI",
                },
                {
                  path: "GRBatchUsed>GI_CANCEL",
                },
                {
                  path: "GRBatchUsed>CancelConfirm",
                },
                {
                  path: "GRBatchUsed>temp",
                },
              ],
              formatter: this.highlightFormatter.bind(this),
            },
          }),
        });
        var oBinding = oTable.getBinding("items");
        var oSorter = [new Sorter("temp", false), new Sorter("ItemNo", false)];

        var getFilter = [
          new Filter("DeleteFlag", "NE", true),
          new Filter("BOM", "EQ", this.haveReqQty),
          new Filter(
            "ScreenType",
            "EQ",
            this.getView().byId("ScreenType").getSelectedKey()
          ),
        ];

        oBinding.filter(getFilter);
        oBinding.sort(oSorter);
      },
      createColumnTable: function (sType, sMRP) {
        var MRPController = sMRP;
        var result = GRForm.findFormName(MRPController);
        var column = [];
        var row = [];
        var setColumn;
        var setRow;
        console.log(result)
        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([key, val]) => {
            if (val.valueID === "ItemNo") {
              setColumn = new Column({
                header: new Text({
                  text: val.label,
                }),
                importance: "High",
                demandPopin: true,
              });
            } else {
              setColumn = new Column({
                header: new Text({ text: val.label }),
                demandPopin: true,
                popinDisplay: "Inline",
                minScreenWidth: "Desktop",
              });
            }

            var setUnit;

            setUnit = { path: "GRBatchUsed>Unit" };
            if (val.unit == true) {
              if (val.valueID === "Temperature") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>" + val.valueID,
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
                      { path: "GRBatchUsed>MeterBefore" },
                      { path: "GRBatchUsed>MeterAfter" },
                    ],
                    formatter: this.calculateObserve.bind(this),
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setUnit,
                });
              } else if (val.valueID === "QtyL30") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>Qty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setUnit,
                });
              } else if (val.valueID === "RequirementQty") {
                setRow = new sap.m.ObjectNumber({
                  number: this._PassDB.RequirementQty,
                  unit: setUnit,
                });
              } else if (val.valueID === "WithdrawalQty") {
                setRow = new sap.m.ObjectNumber({
                  number: this._PassDB.WithdrawalQty,
                  unit: setUnit,
                });
              } else if (val.valueID === "NetQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>NetQty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setUnit,
                });
              } else if (val.valueID === "Actual") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>Actual",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },

                  unit: setUnit,
                });
              } else if (val.valueID === "PartFull") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>PartFull",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setUnit,
                });
              } else if (val.valueID === "GainLoss") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>GainLoss",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setUnit,
                });
              } else if (val.valueID === "ConvertQty") {
                var setConverQty, setConverUnit;
                if (this._PassDB.CWM === true) {
                  setConverQty = "GRBatchUsed>ParallelQty";
                  setConverUnit = "GRBatchUsed>ParallelUoM";
                } else {
                  setConverQty = "GRBatchUsed>ConvertQty";
                  setConverUnit = "GRBatchUsed>ConvertUnit";
                }

                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: setConverQty,
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: {
                    path: setConverUnit,
                  },
                });
              } else if (val.valueID === "VolumeObs") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>Qty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: { path: "GRBatchUsed>Unit" },
                });
              } else {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>" + val.valueID,
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setUnit,
                });
              }
            } else {
              if (val.valueID === "Density") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>Density",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                });
              } else if (val.valueID === "Size") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>Size",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                });
              } else if (val.valueID === "ItemNo") {
                setRow = new sap.m.Text({
                  text: {
                    path: "GRBatchUsed>" + val.valueID,
                  },
                });

              } else if (val.valueID === "Status") {
                setRow = new sap.m.ObjectStatus({
                  text: {
                    parts: [
                      {
                        path: "GRBatchUsed>GI",
                      },
                      {
                        path: "GRBatchUsed>GI_CANCEL",
                      },
                      {
                        path: "GRBatchUsed>CancelConfirm",
                      },
                      {
                        path: "GRBatchUsed>temp",
                      },
                      {
                        path: "GRBatchUsed>EditState",
                      },
                    ],
                    formatter: this.statusFormatter.bind(this),
                  },
                  state: {
                    parts: [
                      {
                        path: "GRBatchUsed>GI",
                      },
                      {
                        path: "GRBatchUsed>GI_CANCEL",
                      },
                      {
                        path: "GRBatchUsed>CancelConfirm",
                      },
                      {
                        path: "GRBatchUsed>temp",
                      },
                    ],
                    formatter: this.highlightFormatter.bind(this),
                  },
                });
              } else if (val.valueID === "PostingDate") {
                setRow = new sap.m.Text({
                  text: {
                    path: "GRBatchUsed>" + val.valueID,
                    type: "sap.ui.model.odata.type.Date",
                    constraints: { displayFormat: "Date" },
                  },
                });
              } else {
                setRow = new sap.m.Text({
                  text: {
                    path: "GRBatchUsed>" + val.valueID,
                  },
                });
              }
            }
            column.push(setColumn);
            row.push(setRow);
          });
        });
        column.push(
          new Column({
            header: new Text({
              text: "",
            }),
            importance: "High",
            hAlign: "End",
          })
        );
        row.push(
          new sap.m.Button({
            text: "Cancel",
            type: "Negative",
            press: this._handleCancelGI.bind(this),
            visible: {
              parts: [
                { path: "GRBatchUsed>GI" },
                { path: "GRBatchUsed>GI_CANCEL" },
                { path: "GRBatchUsed>CancelConfirm" },
              ],
              formatter: this.visibleCancel.bind(this),
            },
          })
        );

        if (sType === "Column") {
          return column;
        } else if (sType === "Row") {
          return row;
        }
      },
      visibleCancel: function (sGI, GI_CANCEL, CancelConfirm) {
        if (sGI === true) {
          return true;
        } else {
          return false;
        }
      },
      highlightFormatter: function (sGI, GI_CANCEL, CancelConfirm, sTemp) {
        if (sTemp == true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI == true && GI_CANCEL == false && CancelConfirm == false) {
            return sap.ui.core.MessageType.Success;
          } else if (
            sGI == true &&
            GI_CANCEL == true &&
            CancelConfirm == false
          ) {
            return sap.ui.core.MessageType.Warning;
          } else if (
            sGI == false &&
            GI_CANCEL == false &&
            CancelConfirm == false
          ) {
            return sap.ui.core.MessageType.Warning;
          } else if (
            sGI == true &&
            GI_CANCEL == true &&
            CancelConfirm == true
          ) {
            return sap.ui.core.MessageType.Warning;
          }
        }
      },
      statusFormatter: function (sGI, GI_CANCEL, CancelConfirm, sTemp, sEdit) {
        console.log(sTemp);
        if (sTemp == true) {
          return "New";
        } else {
          if (sEdit || sEdit == true) {
            return "Edited";
          } else {
            if (sGI == true && GI_CANCEL == false && CancelConfirm == false) {
              return "Approved";
            } else if (
              sGI == true &&
              GI_CANCEL == true &&
              CancelConfirm == false
            ) {
              return "Pending Cancel";
            } else if (
              sGI == false &&
              GI_CANCEL == false &&
              CancelConfirm == false
            ) {
              return "Pending";
            } else if (
              sGI == false &&
              GI_CANCEL == true &&
              CancelConfirm == true
            ) {
              return "Cancel";
            }
          }
        }
      },

      calculateNetQty: function (Qty, Size) {
        var result = parseFloat(Size) * parseFloat(Qty);
        if (isNaN(result)) {
          result = 0;
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/NetQty", result);
        }
        return result;
      },
      calculateActual: function (Before, After) {
        var result = parseFloat(Before) - parseFloat(After);
        if (isNaN(result)) {
          result = 0;
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/Actual", result);
        }
        return result;
      },
      calculatePartFull: function (Qty, Size, Before, After) {
        var ActualUsed = this.calculateActual(Before, After);
        var NetQty = this.calculateNetQty(Qty, Size);
        var result = parseFloat(NetQty) - parseFloat(ActualUsed);
        if (isNaN(result)) {
          result = 0;
        }
        if (result <= 0) {
          result = "";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/PartFull", result);
        }
        return result;
      },
      calculateLG: function (Qty, Size, Before, After) {
        var ActualUsed = this.calculateActual(Before, After);
        // parseFloat(this._PassDB.RequirementQty)
        var NetQty = this.calculateNetQty(Qty, Size);
        var result = parseFloat(ActualUsed) - parseFloat(NetQty);
        if (isNaN(result)) {
          result = 0;
        }
        if (result <= 0) {
          result = "";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/GainLoss", result);
        }
        return result;
      },
      calculateObserve: function (Before, After) {
        var result = parseFloat(After) - parseFloat(Before);
        if (isNaN(result)) {
          result = 0;
        }
        //check after > before
        return result;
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
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            batchDialogModel.setProperty("/Qty", QtyL30);
          }
          return QtyL30;
        } catch (error) {
          console.error("Error fetching QtyL30:", error);
          return 0;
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
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          if (setLastBatch) {
            batchDialogModel.setProperty("/LastBatch", setLastBatch);
          }
        }
        console.log(setLastBatch);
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
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            batchDialogModel.setProperty("/Density", Density);
          }
          return Density;
        } else {
          return 0;
        }
      },
      findSize: async function (Material, Plant, Batch, Location) {
        try {
          const Size = await new Promise((resolve, reject) => {
            var setPath =
              "/GetSizeSet(Material='" +
              Material +
              "',Plant='" +
              Plant +
              "',Batch='" +
              Batch +
              "',StorageLocation='" +
              Location +
              "')";
            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                resolve(oData.Size);
              },
              error: (oError) => {
                reject(0);
              },
            });
          });
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            batchDialogModel.setProperty("/Size", Size);
          }
          return Size;
        } catch (error) {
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
        if (Batch) {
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

      _setFormatForm: function (oContext, sType, sScreen, sIndex) {
        var getSelectedIcontab = this.getView().byId("ScreenType");
        var MRPController = getSelectedIcontab.getSelectedKey();
        var result = GRForm.findFormName(MRPController);
        var fElements = [];
        var element;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([keyForm, valueForm]) => {
            element = this._detectBidingID(valueForm, oContext, sScreen, sIndex);
            FormEML.push(element);
            fElements.push({ header: valueForm.headerText, element: element });
          });
        });
        const transformedArray = [];
        for (const item of fElements) {
          const existingGroup = transformedArray.find(
            (group) => group.header === item.header
          );

          if (existingGroup) {
            existingGroup.element.push(item.element);
          } else {
            transformedArray.push({
              header: item.header,
              element: [item.element],
            });
          }
        }

        // fContainer = new FormContainer({
        //   formElements: FormEML,
        // });
        return transformedArray;
      },
      _detectBidingID: function (oValForm, oContext, sType, sIndex) {
        var getScreenType = this.getView().byId("ScreenType").getSelectedKey();

        var result, oInputHelp;
        var getGI = oContext.GI;
        var setEnable = true;
        if (getGI !== true) {
          setEnable = true;
        }
        var setUnit;
        // if (this._PassDB.MRPController === "R02") {
        //   setUnit = "KG";
        // } else {
        //   setUnit = { path: "/Unit" };
        // }
        setUnit = { path: "/Unit" };
        // var that = this;
        switch (oValForm.valueID) {
          case "Location":
            oInputHelp = new Input({
              enabled: setEnable,
              showValueHelp: true,
              // valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "GRBatchUsed>/StorageListGR",
                template: new sap.ui.core.Item({
                  text: "{GRBatchUsed>StorageLocation}",
                }),
              },
              valueHelpRequest: this.onValueHelpStorage.bind(this),
              value: {
                path: "/Location",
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
            //oContext.getProperty("Batch");
            oInputHelp = new Input({
              enabled: this._PassDB.BatchFlag,
              showValueHelp: true,
              // valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "GRBatchUsed>/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{GRBatchUsed>Batch}",
                }),
              },
              valueHelpRequest: this.onValueHelpBatchNo.bind(this),
              value: {
                path: "/Batch",
              },
              valueLiveUpdate: true,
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
                  value: {
                    path: { path: callFunction.formatPath(sType, "Qty") }, type: 'sap.ui.model.type.Float'
                  },
                  type: "Text",
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'Qty', sType, sIndex);
                  }.bind(this),
                  // liveChange: function (oEvent) {
                  //   this.onChange(oEvent, 'Qty', sType, sIndex);
                  // }.bind(this),
                  // autocomplete: true,
                  // type: "Text",
                  // valueLiveUpdate: true,
                  // liveChange: this.onChange.bind(this),
                  // type: "Number",
                  // enabled: true,
                  // editable: true,
                  description: { path: callFunction.formatPath(sType, "Unit") },
                  fieldWidth: "60%",
                }),
              ]
            });
            break;
          case "WithdrawalQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: this._PassDB.WithdrawalQty,
                  enabled: false,
                  editable: true,
                  description: setUnit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "RequirementQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: this._PassDB.RequirementQty,
                  enabled: false,
                  editable: true,
                  description: setUnit,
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
                  description: setUnit,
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
                  description: setUnit,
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
                    path: "/Density",
                    // parts: [
                    //   { path: "/Material" },
                    //   { path: "/Plant" },
                    //   { path: "/LastBatch" },
                    // ],
                    // formatter: this.findDensity.bind(this),
                  },
                  valueLiveUpdate: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "Size":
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
                      { path: "/Location" },
                    ],
                    formatter: this.findSize.bind(this),
                  },
                  editable: true,
                }),
              ],
            });
            break;
          case "NetQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [{ path: "/Qty" }, { path: "/Size" }],
                    formatter: this.calculateNetQty.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: setUnit,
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
                    parts: [{ path: "/MeterBefore" }, { path: "/MeterAfter" }],
                    formatter: this.calculateActual.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: setUnit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "Prod":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: "",
                  enabled: false,
                  editable: true,
                  description: setUnit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "PartFull":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      { path: "/Qty" },
                      { path: "/Size" },
                      { path: "/MeterBefore" },
                      { path: "/MeterAfter" },
                    ],
                    formatter: this.calculatePartFull.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: setUnit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "GainLoss":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      { path: "/Qty" },
                      { path: "/Size" },
                      { path: "/MeterBefore" },
                      { path: "/MeterAfter" },
                    ],
                    formatter: this.calculateLG.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: setUnit,
                  fieldWidth: "60%",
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
                  description: setUnit,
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
                  description: setUnit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "ConvertQty":
            var passBatch, setUnitUom;

            if (this._PassDB.CWM == true) {
              setUnitUom = "/ParallelUoM";
            } else {
              setUnitUom = "/ConvertUnit";
            }
            if (this._detectScreenType() === "02") {
              passBatch = "/LastBatch";
            } else {
              passBatch = "/Batch";
            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      {
                        path: "/Material",
                      },
                      {
                        path: "/Plant",
                      },
                      {
                        path: passBatch,
                      },
                      {
                        path: "/Unit",
                      },
                      {
                        path: setUnitUom,
                      },
                      {
                        path: "/Qty",
                      },
                    ],
                    formatter: this.convertUom.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S4",
                  }),
                }),
                new sap.m.Select({
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S4",
                  }),
                  change: this.onSelect.bind(this),
                  selectedKey: {
                    path: setUnitUom,
                  },
                  items: {
                    path: "GRBatchUsed>/unitList",
                    template: new sap.ui.core.Item({
                      key: "{GRBatchUsed>UoM}",
                      text: "{GRBatchUsed>UoM}",
                    }),
                  },
                  enabled: true,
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
                  enabled: setEnable,
                  value: {
                    path: "/DipBefore",
                  },
                  liveChange: this.onChange.bind(this),
                  valueLiveUpdate: true,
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
                  enabled: setEnable,
                  value: {
                    path: "/DipAfter",
                  },
                  liveChange: this.onChange.bind(this),
                  valueLiveUpdate: true,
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
                  enabled: setEnable,
                  value: {
                    path: "/TempBefore",
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  valueLiveUpdate: true,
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
                  enabled: setEnable,
                  value: {
                    path: "/TempAfter",
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  valueLiveUpdate: true,
                  editable: true,
                  description: "C",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          // findLastBatch: async function (sProductCode,sPlant,sSloc) {
          case "LastBatch":
            oInputHelp = new Input({
              enabled: false,
              value: {
                path: "/LastBatch",
              },
              valueLiveUpdate: true,
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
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
                        path: "/Location",
                      },
                      {
                        path: "/Density",
                      },
                      {
                        path: "/TempBefore",
                      },
                      {
                        path: "/DipBefore",
                      },
                    ],
                    formatter: this.convertObsBefore.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: setUnit,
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
                        path: "/Location",
                      },
                      {
                        path: "/Density",
                      },
                      {
                        path: "/TempAfter",
                      },
                      {
                        path: "/DipAfter",
                      },
                    ],
                    formatter: this.convertObsAfter.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: setUnit,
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
                    // path: "/VolumeObs",
                    parts: [
                      {
                        path: "/Location",
                      },
                      {
                        path: "/Density",
                      },
                      {
                        path: "/TempBefore",
                      },
                      {
                        path: "/TempAfter",
                      },
                      {
                        path: "/DipBefore",
                      },
                      {
                        path: "/DipAfter",
                      },
                    ],
                    formatter: this.convertVolumnObs.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: setUnit,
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
                    path: "/EstimateQty",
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
                    path: "/LossGainQty",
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
                    path: "/LossGainPercent",
                  },
                  enabled: false,
                }),
              ],
            });
            break;
        }

        return result;
      },
      onChange: async function (oEvent, sProperty, sType, sIndex) {
        //after > before
        // var inputControl = oEvent.getSource();

        // var getScreenType = this._detectScreenType();
        // var sNewValue = parseFloat(oEvent.getParameter("value"));
        // var getObject = batchDialogModel.getObject("/");

        // if (getScreenType === "01") {
        //   var setQty;
        //   if (batchDialogModel.getProperty("/Unit") === "PC") {
        //     setQty = parseInt(sNewValue);
        //   } else {
        //     setQty = sNewValue;
        //   }
        //   batchDialogModel.setProperty("/Qty", setQty);

        // }
      },
      onSubmit: function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var sNewValue = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var oBindingContext, BatchObj;
        console.log(sNewValue)
        inputControl.setValue(sNewValue)
        var getObject = callFunction.getDataModel(sType, sIndex);
        if (sProperty === "Qty") {
          callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", sNewValue);
        } else if (sProperty === "ParallelQty" || sProperty === "ConvertQty") {
          // this.upDateModel(sType, sIndex, "Qty", "0.000");
        }
        this._PassValueToCalConvert(getObject, sIndex, sType)

      },
      _PassValueToCalConvert: function (sGetObj, sIndex, sType) {
        // this.calculateConvert(sGetObj.ConvertUnit,
        //   sGetObj.ParallelUoM,
        //   sGetObj.Qty,
        //   sGetObj.Actual,
        //   sGetObj.ParallelQty,
        //   sGetObj.ConvertQty,
        //   sGetObj.CWM,
        //   sGetObj.Unit,
        //   sGetObj.Material,
        //   sGetObj.Plant,
        //   sGetObj.Batch,
        //   sGetObj.InOut,
        //   sGetObj.ScreenType,
        //   sGetObj.SelectUnit,
        //   sIndex,
        //   sType)
      },
      onSelect: async function (oEvent) {

      },
      convertObsBefore: async function (sLocation, sDensity, sTemp, sDip) {
        var result = await this.convertObs(sLocation, sDensity, sTemp, sDip);
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();

          batchDialogModel.setProperty("/QtyObsBefore", result);
        }
        return result;
      },
      convertObsAfter: async function (sLocation, sDensity, sTemp, sDip) {
        var result = await this.convertObs(sLocation, sDensity, sTemp, sDip);
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();

          batchDialogModel.setProperty("/QtyObsAfter", result);
        }
        return result;
      },
      convertVolumnObs: async function (
        sLocation,
        sDensity,
        TempBefore,
        TempAfter,
        DipBefore,
        DipAfter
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
        console.log(before);
        console.log(after);
        var result;

        if (parseFloat(before) === 0) {
          result = parseFloat(after);
        } else {
          result = parseFloat(before) - parseFloat(after);
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();

          batchDialogModel.setProperty("/Qty", result);
        }

        return result;
      },

      convertObs: async function (sLocation, sDensity, sTemp, sDip) {
        // var levelTank = parseFloat(DipAfter) - parseFloat(DipBefore);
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
      convertUom: async function (
        sPoCode,
        sPlant,
        sBatch,
        sUnitIn,
        sUnitOut,
        sQty
      ) {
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
            sUnitOut +
            "',QuantityIn=" +
            encodedsQty +
            ",TempDegree=" +
            TempDegree +
            ",Density=" +
            Den +
            ")";

          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              console.log(setPath);
              console.log(oData);
              resolve(oData.QuantityOut);
            },
            error: (oError) => {
              console.log(oError);
              reject(0);
            },
          });
        });
        var result = await getConvertQty;
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          if (this._PassDB.CWM === true) {
            batchDialogModel.setProperty("/ParallelQty", result);
            batchDialogModel.setProperty("/ParallelUoM", sUnitOut);
          } else {
            batchDialogModel.setProperty("/ConvertQty", result);
            batchDialogModel.setProperty("/ConvertUnit", sUnitOut);
          }
        }

        return result;
      },
      onValueHelpStorage: function (oEvent) {
        // this.setStroageLocate = oEvent.getSource();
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
        var batchDialogModel = this.oBatchDialog.getModel();
        this._checkLastBatch = false;
        var oFilter = [];
        if (batchDialogModel.getProperty("/Location")) {
          oFilter = [
            // new Filter(
            //   "StorageLocation",
            //   FilterOperator.Contains,
            //   batchDialogModel.getProperty("/Location")
            // ),
          ];
        }

        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpLastBatch: function (oEvent) {
        var batchDialogModel = this.oBatchDialog.getModel();
        this._checkLastBatch = true;
        var oFilter = [
          new Filter(
            "StorageLocation",
            FilterOperator.Contains,
            batchDialogModel.getProperty("/Location")
          ),
        ];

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
            new Filter("StorageLocation", FilterOperator.Contains, sValue),
            new Filter("Description", FilterOperator.Contains, sValue)
          );
          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },
      _getUpdateStruture: async function (sDailogName, sSetType, sSetPath, sGetObj, sSelected) {
        var oModel = this.getView().getModel("GRBatch");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var getModel = callFunction.getDataModel(this.oBatchDialog, sSetType, sSetPath);
        if (sDailogName === "Code") {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Material", sSelected.ProductCode);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BatchFlag", sSelected.BatchFlag);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MRPController", sSelected.MRPController);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ProdnSup", sSelected.ProdnSup);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MatGrp", sSelected.MatGrp);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "CWM", sSelected.CWM);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Unit", sSelected.Unit);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SelectUnit", sSelected.Unit);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BaseUnit", sSelected.Unit);
          // this.upDateModel(sSetType, sSetPath, "BaseUnit", sSelected.BaseUnit);
          // this._setUnit(sSelected.ProductCode, "Add", sGetObj);
          // this._FetchSlocData(sSelected);

        } else if (sDailogName === "Stroage") {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Location", sSelected.StorageLocation);
        } else if (sDailogName == "Batch") {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Material", sSelected.ProductCode);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Batch", sSelected.Batch);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Location", sSelected.StorageLocation);
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === sSelected.ProductCode
          );

          if (filteredProducts) {
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BatchFlag", filteredProducts.BatchFlag);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MRPController", filteredProducts.MRPController);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ProdnSup", filteredProducts.ProdnSup);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MatGrp", filteredProducts.MatGrp);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "CWM", filteredProducts.CWM);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Unit", filteredProducts.Unit);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BaseUnit", filteredProducts.Unit);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SelectUnit", filteredProducts.Unit);
            if (filteredProducts.CWM === true && sSelected.UoMParallel === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ParallelUoM", sSelected.UoMParallel);
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ConvertUnit", "");
            } else {
            }

          }


        }

      },

      _onFilterConfirm: async function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        var batchDialogModel = this.oBatchDialog.getModel();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oSelectedItem) {
          var getSelected = oSelectedItem[0].getObject();
          setPath = 0;
          setType = "Edit";
          bassController
          getObject = this.getDataModel(this.oBatchDialog, setType, setPath);

          oEvent.getSource().getBinding("items").filter([]);
          this._getUpdateStruture(oDailogName, setType, setPath, getObject, getSelected);
        }


      },
      onChangeSloc: function (oEvent) {
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }
        // var getObject = this.getDataModel(sType, sIndex);
        callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Location", getInputValue);
      },
      onChangeBatch: async function (oEvent) {
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }

        var getObject = this.getDataModel(sType, sIndex);
        var oModel = this.getView().getModel("Flushing");
        var BatchList = oModel.getProperty("/BatchHelpList");
        var filteredBatchLists = BatchList.find(
          (product) => product.Batch === getInputValue
        );
        if (filteredBatchLists) {
          this._getNewStructure("Batch", sType, sIndex, getObject, filteredBatchLists);
        }

      },
      _handleEdit: function (oEvent) {
        var GRBatchPage = this.getView().byId("GRBatchUsed"),
          footerState = GRBatchPage.getShowFooter() ? false : true;
        GRBatchPage.setShowFooter(footerState);
      },
      _handleCancel: function (oEvent) {
        var GRBatchPage = this.getView().byId("GRBatchUsed"),
          footerState = GRBatchPage.getShowFooter() ? false : true;
        GRBatchPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/messageNoti", []);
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
        this._refreshView("Refresh");
        oModel.refresh(true);

        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_Message"
        );
        oMessagePopover.setModel(oModel);
      },
      _handlePost: function (oEvent) {
        var getTable = this.getView().byId("tableGRBatchUsed");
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
      _handleDelete: function (oEvent) {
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
      _handleCancelGI: function (oEvent) {
        var oButton = oEvent.getSource();
        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oContext = oButton.getBindingContext("GRBatchUsed");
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
                  ScheduledStart: formatValue.DateFormat2(setNewDate),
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

      _handleUpdateOdata: async function (oType) {
        var getList = this.getView().byId("tableGRBatchUsed");
        var aSelectedItems = getList.getSelectedItems();
        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var upDateList = [];
        var PostDate = Fragment.byId(
          this.createId("PostingDateDialog"),
          "PostingDate"
        ).getDateValue();
        aSelectedItems.forEach(function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("GRBatchUsed");
          var oSelectedObject = oContext.getObject();
          var ComponentTemp = oModel.getProperty("/ComponentTemp");
          var ComponentList = oModel.getProperty("/ComponentList");
          var copieObject = {
            ...oSelectedObject,
          };
          if (oType == "Cancel") {
            if (oSelectedObject.GI == true) {
              copieObject["GI_CANCEL"] = true;
              // delete copieObject.temp;
              upDateList.push(copieObject);
            } else {
              console.log(copieObject);
              // alert("GI is false");
            }
          } else {
            if (oSelectedObject.GI == true) {
              oMessage = {
                title: "รายการ: " + oSelectedObject.ItemNo,
                subtitle: "",
                type: MessageType.Warning,
                message: "ไม่สามารถทำรายการได้เนื่องจากมีการนำไปออกเอกสารแล้ว",
                description:
                  "ไม่สามารถทำรายการได้เนื่องจากมีการนำไปออกเอกสารแล้ว",
              };
              getNotis.push(oMessage);
            } else {
              if (oType == "Delete") {
                if (oSelectedObject.temp == true) {
                  var iIndexToRemove = ComponentTemp.findIndex(function (item) {
                    return item === oSelectedObject;
                  });

                  var iIndexToRemoveList = ComponentList.findIndex(function (
                    item
                  ) {
                    return item === oSelectedObject;
                  });
                  if (iIndexToRemove !== -1 && iIndexToRemoveList !== -1) {
                    ComponentTemp.splice(iIndexToRemove, 1);
                    oModel.setProperty("/ComponentTemp", ComponentTemp);
                    that._UpdateTemp(ComponentTemp);
                    ComponentList.splice(iIndexToRemoveList, 1);
                    oModel.setProperty("/ComponentList", ComponentList);
                    oMessage = {
                      title: "รายการ: " + oSelectedObject.ItemNo,
                      subtitle: "",
                      type: MessageType.Success,
                      message: "ลบสำเร็จ",
                      description:
                        "รายการ: " + oSelectedObject.ItemNo + "ลบสำเร็จ",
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
                      description:
                        "ไม่สามารถลบได้เนื่องจากมีการนำไปออกเอกสารแล้ว",
                    };
                    getNotis.push(oMessage);
                  } else {
                    copieObject["DeleteFlag"] = true;
                    delete copieObject.ItemSet;
                    delete copieObject.__metadata;
                    if (copieObject["DeleteFlag"] === true) {
                      upDateList.push(copieObject);
                    }
                  }
                  // copieObject["DeleteFlag"] = true;
                  // delete copieObject.ItemSet;
                  // delete copieObject.__metadata;
                  // if (copieObject["DeleteFlag"] === true) {
                  //   upDateList.push(copieObject);
                  // }
                }
              } else if (oType == "Post") {
                // copieObject.PostingDate = oDateFormat.format(new Date());
                copieObject.PostingDate = formatValue.DateFormat(PostDate);
                copieObject.Density = copieObject.Density.toString();
                copieObject.Actual = copieObject.Actual.toString();
                copieObject.MeterAfter = copieObject.MeterAfter.toString();
                copieObject.MeterBefore = copieObject.MeterBefore.toString();
                copieObject.NetQty = copieObject.NetQty.toString();
                copieObject.PartFull = copieObject.PartFull.toString();
                copieObject.Qty = copieObject.Qty.toString();
                copieObject.VolumeObs = copieObject.VolumeObs.toString();
                copieObject.ParallelQty = copieObject.ParallelQty.toString();
                copieObject.ConvertQty = copieObject.ConvertQty.toString();
                copieObject.Temperature = copieObject.Temperature.toString();
                copieObject.LossGainQty = copieObject.LossGainQty.toString();
                copieObject.EstimateQty = copieObject.EstimateQty.toString();
                copieObject.DipBefore = copieObject.DipBefore.toString();
                copieObject.DipAfter = copieObject.DipAfter.toString();
                copieObject.TempBefore = copieObject.TempBefore.toString();
                copieObject.TempAfter = copieObject.TempAfter.toString();

                if (copieObject.GI == true) {
                  oMessage = {
                    title: "รายการ: " + copieObject.ItemNo,
                    subtitle: "",
                    type: MessageType.Error,
                    message:
                      "ไม่สามารถโพสต์ได้เนื่องจากมีการนำรายการไปออกเอกสารแล้ว",
                    description:
                      "ไม่สามารถลบได้เนื่องจากมีการนำไปออกเอกสารแล้ว",
                  };
                  getNotis.push(oMessage);
                } else if (parseFloat(copieObject.Qty) === 0) {
                  upDateList.push(
                    that.doMessageboxAction(copieObject, oSelectedObject)
                  );
                } else {
                  delete copieObject.temp;
                  delete copieObject.ItemSet;
                  delete copieObject.EditState;
                  if (that.haveReqQty === true) {
                    copieObject.BOM = true;
                  } else {
                    copieObject.BOM = false;
                  }
                  if (oSelectedObject.temp === true) {
                    const indexTemp = ComponentTemp.findIndex(
                      (item) => item.ItemNo === oSelectedObject.ItemNo
                    );
                    ComponentTemp.splice(indexTemp, 1);
                    that._UpdateTemp(ComponentTemp);
                  }
                  upDateList.push(copieObject);
                }

              }
            }
          }
        });

        Promise.all(upDateList)
          .then(async function (aData) {
            var postArray = aData.filter((element) => element !== null);
            console.log(postArray);

            if (postArray.length > 0) {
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
                }
              });
            }

          })
          .catch(function (err) {
            console.log(err);
          });

      },
      doMessageboxAction: function (item, oSelectedObject) {
        var oModel = this.getView().getModel("GRBatchUsed");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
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
                  delete item.default;
                  delete item.EditState;
                  if (oSelectedObject.temp === true) {
                    const indexTemp = ComponentTemp.findIndex(
                      (item) => item.ItemNo === oSelectedObject.ItemNo
                    );
                    ComponentTemp.splice(indexTemp, 1);
                    that._UpdateTemp(ComponentTemp);
                  }
                  //do something
                  //etc
                  resolve(item); // or some other variable
                } else {
                  resolve(null);
                }
              },
            }
          );
        });
      },
      _onTableUpate: function (event) {
        var getlistTitle = this.getView().byId("listTitle");
        const count = event.getParameter("total");
        getlistTitle.setText("Batch List(" + count + ")");
      },
    });
  }
);
