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
    "zppe0021/baseController/formatDateInput",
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
    formatDateInput,
    callFunction
  ) {
    "use strict";
    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.GR.GRBatch", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          GR: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageListGR: [],
          BatchHelpList: [],
          messageNoti: [],
          unitList: [],
          ReasonMovement: []
        });

        this.getView().setModel(oModel, "GRBatch");
        this.oRouter
          .getRoute("RouteGRBatch")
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
          .get("TempModel").GR;

        this.haveReqQty =
          parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;
        this._onClearMsg();
        this._refreshView("Init");
      },
      _refreshView: function (sType) {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableGRBatch");
        this.getTable.setBusy(true);
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();

        var oModel = this.getView().getModel("GRBatch");
        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);

        var setDefualtScreenType;
        if (
          this._PassDB.MRPController === "I01" &&
          this._POModel.OrderType.includes("BL") === true
        ) {
          setDefualtScreenType = "02";
        } else {
          setDefualtScreenType = "01";
        }

        var defaultBatch = {
          Actual: "0.000",
          BOM: this.haveReqQty,
          Batch: this._POModel.BatchNo,
          DeleteFlag: false,
          Density: "0.000",
          DensityLast: "0.000",
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
          // GI: false,
          GI: false,
          GI_CANCEL: false,
          GainLoss: "0.000",
          ItemNo: this.generateRunningItemNo(
            oModel.getProperty("/ComponentList")
          ),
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
          TransType: "02",
          Unit: this._PassDB.Unit,
          OrderType: this._POModel.OrderType,
          ProdnSup: this._PassDB.ProdnSup,
          MatGrp: this._PassDB.MatGrp,
          ScreenType: setDefualtScreenType,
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
          CancelConfirm: false,
          OrderItem: this._PassDB.OrderItem,
          QtyObsBefore: "0.000",
          QtyObsAfter: "0.000",
          ReasonMvt: "",
          ReasonMvtDesc: "",
          temp: true,
        };
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "02"),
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

        ];
        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterHelpBatch);
        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);
        var getStorageList = this.fetchOdata("BatchHelpSet", filterSloc);

        var getStockList = this.fetchOdata("StockHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);
        var setSlocHelp = this.fetchOdata("SlocHelpSet", filterSloc);

        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PCId),
        ]);

        var getReason = this.fetchOdata("GetReasonMvtSet", [
          new Filter("TransType", "EQ", "02"),
        ]);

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
        var filterComponent = [new Filter("ProductionOrder", "EQ", this._POId),
        new Filter("TransType", "EQ", "02"),
        new Filter("ProductCode", "EQ", this._PCId)];
        var getComponent = this.fetchOdata("ComponentListGRSet", filterComponent);
        var that = this;

        oModel.setProperty("/PO", that._POId);
        getComponent
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie)
              var foundObject = oDataCopie.find(obj => obj.RequirementQty === this._PassDB.RequirementQty && obj.Unit === this._PassDB.Unit);
              if (foundObject) {
                oModel.setProperty("/GR", foundObject);

              } else {
                oModel.setProperty("/GR", that._PassDB);
              }
              // oModel.setProperty("/ReasonMovement", oDataCopie);

            }.bind(this)
          )
          .catch(function (oError) {
            oModel.setProperty("/GR", that._PassDB);

            console.log(oError);
          });



        var ComponentTemp = oModel.getProperty("/ComponentTemp");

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
            var setDefaultUnit = [{ UoM: "", UoMText: "" }];
            const uniqueArray = that.removeDuplicateObjects(oDataUnit);
            var merageArr = setDefaultUnit.concat(uniqueArray);
            // uniqueArray.push(noSelcetObject);
            oModel.setProperty("/unitList", merageArr);

            //DB
            var oDataDB = results[4].results;
            console.log(oDataDB);
            that.getTable.setBusy(false);
            if (that.haveReqQty === true) {
              if (defaultBatch.Batch !== "") {
                var getBatch = [...oDataDB].filter(function (obj) {
                  return (
                    obj.DeleteFlag === false && obj.Batch === defaultBatch.Batch
                  );
                });
                if (getBatch.length === 0) {
                  var filterBatch = [...batchDB].find(function (obj) {
                    return obj.Batch === defaultBatch.Batch;
                  });
                  if (filterBatch) {
                    defaultBatch.Location = filterBatch.StorageLocation;
                  }
                  var productCodeList = oModel.getProperty("/ProductCodeList");
                  if (filterBatch !== undefined) {
                    var filteredProducts = productCodeList.find(
                      (product) =>
                        product.ProductCode === filterBatch.ProductCode
                    );
                    defaultBatch.ProdnSup = filteredProducts.ProdnSup;
                    defaultBatch.MatGrp = filteredProducts.MatGrp;
                    var setConvertUnit = oDataUnit.find(
                      (obj) => obj.UoM !== defaultBatch.Unit
                    );
                    var setUnit;
                    if (setConvertUnit) {
                      setUnit = setConvertUnit.UoM;
                    } else {
                      setUnit = defaultBatch.Unit;
                    }

                    var setParallelUoM, ConvertUnit;
                    if (that._PassDB.CWM === true) {
                      setParallelUoM = setUnit;
                      ConvertUnit = "";
                    } else {
                      setParallelUoM = "";
                      ConvertUnit = setUnit;
                    }
                    defaultBatch.ParallelUoM = setParallelUoM;
                    defaultBatch.ConvertUnit = ConvertUnit;

                    var foundObject = ComponentTemp.find(function (obj) {
                      return Object.keys(defaultBatch).every(function (key) {
                        return obj[key] === defaultBatch[key];
                      });
                    });
                    if (foundObject) {
                    } else {
                      ComponentTemp.push(defaultBatch);
                    }
                  } else {
                    // ComponentTemp.push(defaultBatch);
                  }
                }
              }
            }

            var Order = that._POId,
              Material = that._PCId,
              filterTemp = ComponentTemp.filter(function (component) {
                return (
                  component.Order === Order && component.Material === Material
                );
              });
            var addTempToDataCopie = [...oDataDB].concat([...filterTemp]);

            oModel.setProperty("/ComponentList", addTempToDataCopie);
            var getSelectedIcontab = that.getView().byId("ScreenType");
            getSelectedIcontab.setSelectedKey(setDefualtScreenType);
            if (sType === "Init") {
              that._setBidingForm(getSelectedIcontab.getSelectedKey());
            }
          })
          .catch(function (error) {
            MessageBox.error(error);
            // Handle error if any of the OData requests fail
          });

        getReason
          .then(
            function (data) {
              var setDefault = [{ ReasonMvt: "", ReasonMvtDesc: "" }]
              var oDataCopie = [...data.results];
              var merageArr = setDefault.concat(oDataCopie)
              oModel.setProperty("/ReasonMovement", merageArr);

            }.bind(this)
          )
          .catch(function (oError) {
            // MessageBox.error(oError);
            console.log(oError);
          });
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
          GR: sTenp,
          GRUsed: tempModel.GRUsed,
          Flushing: tempModel.Flushing,
          TimeCon: tempModel.TimeCon,
        });
      },

      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("GRBatch");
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
          var oContext = oSelectedItem.getBindingContext("GRBatch");
          var getApprove = oContext.getProperty("GI");
          if (getApprove == true) {
            oSelectedItem.setSelected(false);
          }
        });
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GRBatch");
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
          var getFormat = this._setFormatForm(oCell.getObject(), "Edit");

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
        var oModel = this.getView().getModel("GRBatch");
        oModel.refresh(true);
        this.oBatchDialog.getModel().setProperty("/", {});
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
          TransType: "02",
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
        var oModel = this.getView().getModel("GRBatch");
        var newBatch = this._BlankBatch("AddNew", oModel);
        newBatch.ScreenType = this._detectScreenType();
        // var productCodeList = oModel.getProperty("/ProductCodeList");
        // var aComponentList = oModel.getProperty("/ComponentTemp");
        // var getListItem = oModel.getProperty("/ComponentList");
        // var UnitList = oModel.getProperty("/unitList");
        // var filteredProducts = productCodeList.find(
        //   (product) =>
        //     product.ProductCode === this._PCId
        // );

        // var setMatGrp, setProdnSup, setUnitCon, setUnitUoM, setUnitConvert, setDL = "";
        // if (filteredProducts) {
        //   setMatGrp = filteredProducts.MatGrp
        //   setProdnSup = filteredProducts.ProdnSup
        // } else {
        //   setMatGrp = "";
        //   setProdnSup = "";
        // }



        // var checkBaseUnit = this._PassDB.BaseUnit != this._PassDB.Unit;
        // var getUoM = UnitList.find((obj) => obj.UoM === "KG");
        // var checkUnitlength = UnitList.filter((obj) => obj.UoM !== this._PassDB.BaseUnit && obj.UoM !== "");
        // var getConvertList = UnitList.find((obj) => obj.UoM !== this._PassDB.BaseUnit && obj.UoM !== "");
        // var setParallelUoM = "";
        // var setConvertUnit = "";

        // if (this._PassDB.CWM === true) {
        //   if (checkBaseUnit === true) {
        //     if (this._PassDB.Unit === "KG") {
        //       setParallelUoM = this._PassDB.Unit;
        //     } else {
        //       if (getUoM) {
        //         setParallelUoM = getUoM.UoM;
        //       } else {
        //         setConvertUnit = getConvertList.UoM
        //       }
        //     }
        //   } else {
        //     if (this._PassDB.Unit === "KG") {
        //       setParallelUoM = this._PassDB.Unit;
        //     } else {
        //       if (getUoM) {
        //         setParallelUoM = getUoM.UoM;
        //       } else {
        //         setConvertUnit = getConvertList.UoM
        //       }
        //     }
        //   }
        // } else {
        //   if (getConvertList) {
        //     setConvertUnit = getConvertList.UoM
        //   } else {
        //     setConvertUnit = "";
        //   }
        // }

        // var newBatch = {
        //   Actual: "0.000",
        //   BOM: this.haveReqQty,
        //   Batch: "",
        //   DeleteFlag: false,
        //   Density: "0.000",
        //   DensityLast: "0.000",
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
        //   TransType: "02",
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
        //   ConvertUnit: setConvertUnit,
        //   ParallelQty: "0.000",
        //   ParallelUoM: setParallelUoM,
        //   CancelConfirm: false,
        //   OrderItem: this._PassDB.OrderItem,
        //   QtyObsBefore: "0.000",
        //   QtyObsAfter: "0.000",
        //   ReasonMvt: "",
        //   ReasonMvtDesc: "",
        //   SelectUnit: this._PassDB.Unit,
        //   CWM: this._PassDB.CWM,
        //   temp: true,
        // };
        // console.log(newBatch)
        var batchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );

        var getFormat = this._setFormatForm(newBatch, "addNew");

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
        var oModel = this.getView().getModel("GRBatch");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var checkValidate = [];
        var StroageLocation = this._FormElement(sForm, 0, 0);
        var BatchNo = this._FormElement(sForm, 0, 1);
        var Qty = this._FormElement(sForm, 0, 4);
        console.log(Qty)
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

        if (this._detectScreenType() === "01") {
          console.log(BatchObj.Qty)
          if (isNaN(BatchObj.Qty) || parseFloat(BatchObj.Qty) === 0) {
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
          var setBatch;

          if (BatchObj.ScreenType === "02") {
            setBatch = BatchObj.LastBatch;

            BatchObj.QtyObsBefore = await this.convertObsBefore(
              BatchObj.Location,
              BatchObj.DensityLast,
              BatchObj.TempBefore,
              BatchObj.DipBefore
            );

            BatchObj.QtyObsAfter = await this.convertObsAfter(
              BatchObj.Location,
              BatchObj.DensityLast,
              BatchObj.TempAfter,
              BatchObj.DipAfter
            );

            BatchObj.Qty = await this.convertVolumnObs(
              BatchObj.Location,
              BatchObj.DensityLast,
              BatchObj.TempBefore,
              BatchObj.TempAfter,
              BatchObj.DipBefore,
              BatchObj.DipAfter,
              0,
              sType

            );
          } else {
            setBatch = BatchObj.Batch;
          }
          // calculateConvert
          this._PassValueToCalConvert(BatchObj, 0, sType)
          // convertUom: async function (
          //   sPoCode,
          //   sPlant,
          //   sBatch,
          //   sUnitIn,
          //   sUnitOut,
          //   sQty

          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            // var oModel = this.getView().getModel("GRBatch");
            BatchObj["EditState"] = true;

            // BatchObj.Actual = BatchObj.Qty;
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
      _oncCancelGI: function () { },

      _setBidingForm: function (sMRP) {
        var oTable = this.getView().byId("tableGRBatch");
        oTable.removeAllColumns();
        var getColumns = this.createColumnTable("Column", sMRP);
        Object.entries(getColumns).forEach(([key, value]) => {
          oTable.addColumn(value);
        });
        var getRows = this.createColumnTable("Row", sMRP);
        oTable.bindAggregation("items", {
          path: "GRBatch>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: "DetailAndActive",
            detailPress: this._onItemPress.bind(this),
            cells: getRows,

            highlight: {
              parts: [
                {
                  path: "GRBatch>GI",
                },
                {
                  path: "GRBatch>GI_CANCEL",
                },
                {
                  path: "GRBatch>CancelConfirm",
                },
                {
                  path: "GRBatch>temp",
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
            } else if (val.valueID === "SelectUnit") {

            } else {
              setColumn = new Column({
                header: new Text({ text: val.label }),
                demandPopin: true,
                popinDisplay: "Inline",
                minScreenWidth: "Desktop",
              });
            }


            var setUnit = { path: "GRBatch>Unit" };
            if (val.unit == true) {
              if (val.valueID === "Temperature") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>" + val.valueID,
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  unit: val.unitPath,
                });
              } else if (val.valueID === "RequirementQty") {
                setRow = new sap.m.ObjectNumber({
                  number: { path: "GRBatch>/GR/RequirementQty" },
                  unit: val.unitPath,
                });
              } else if (val.valueID === "WithdrawalQty") {
                setRow = new sap.m.ObjectNumber({
                  number: { path: "GRBatch>/GR/WithdrawalQty" },
                  unit: val.unitPath,
                });
              } else if (val.valueID === "ParallelQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: 'GRBatch>ParallelQty'
                  },
                  unit: {
                    path: 'GRBatch>ParallelUoM'

                  },
                });
              }
              else if (val.valueID === "ConvertQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: 'GRBatch>ConvertQty'
                    // parts: 
                    // [{ value: 'ConvertQty' }, { path: 'GRBatch>Qty' }, { path: 'GRBatch>Actual' }, { path: 'GRBatch>ConvertQty' }, { path: 'GRBatch>ParallelQty' }, { path: 'GRBatch>CWM' }, { path: 'GRBatch>Unit' }
                    //   , { path: 'GRBatch>BaseUnit' }, { path: 'GRBatch>ConvertUnit' }, { path: 'GRBatch>ParallelUoM' }, { path: 'GRBatch>ScreenType' }, { value: 0 }, { value: 'view' }],
                    // formatter: this.visibleConvert.bind(this),
                  },
                  unit: {
                    path: 'GRBatch>ConvertUnit'
                    // parts: [{ value: 'ConvertQty' }, { path: 'GRBatch>ConvertUnit' }, { path: 'GRBatch>ParallelUoM' }, { path: 'GRBatch>CWM' }, { path: 'GRBatch>ScreenType' }, { path: 'GRBatch>Unit' }, { path: 'GRBatch>BaseUnit' }],
                    // formatter: this._setUnitUom.bind(this),
                  },
                });
              } else if (val.valueID === "VolumeObs") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>Qty",
                    type: "sap.ui.model.type.Float",
                    // formatOptions: {
                    //   minFractionDigits: 2,
                    //   maxFractionDigits: 2,
                    // },
                  },
                  unit: val.unitPath,
                });
              } else {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>" + val.valueID,
                    type: "sap.ui.model.type.Float",
                    // formatOptions: {
                    //   minFractionDigits: 2,
                    //   maxFractionDigits: 2,
                    // },
                  },
                  unit: val.unitPath,
                });
              }
            } else {
              if (val.valueID === "Density") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>DensityLast",
                    type: "sap.ui.model.type.Float",

                  },
                });
              } else if (val.valueID === "SelectUnit") {

              } else if (val.valueID === "ReasonMovent") {
                setRow = new sap.m.ObjectStatus({
                  text: {
                    path: "GRBatch>ReasonMvt",
                    formatter: this.formateReasonDes.bind(this)
                  },
                });
              } else if (val.valueID === "Size") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>Size",
                    type: "sap.ui.model.type.Float",
                  },
                });
              } else if (val.valueID === "ItemNo") {
                setRow = new sap.m.Text({
                  text: {
                    path: "GRBatch>" + val.valueID,
                  },
                });

              } else if (val.valueID === "Status") {
                setRow = new sap.m.ObjectStatus({
                  text: {
                    parts: [
                      {
                        path: "GRBatch>GI",
                      },
                      {
                        path: "GRBatch>GI_CANCEL",
                      },
                      {
                        path: "GRBatch>CancelConfirm",
                      },
                      {
                        path: "GRBatch>temp",
                      },
                      {
                        path: "GRBatch>EditState",
                      },
                    ],
                    formatter: this.statusFormatter.bind(this),
                  },
                  state: {
                    parts: [
                      {
                        path: "GRBatch>GI",
                      },
                      {
                        path: "GRBatch>GI_CANCEL",
                      },
                      {
                        path: "GRBatch>CancelConfirm",
                      },
                      {
                        path: "GRBatch>temp",
                      },
                    ],
                    formatter: this.highlightFormatter.bind(this),
                  },
                });
              } else if (val.valueID === "PostingDate") {
                setRow = new sap.m.Text({
                  text: {
                    path: "GRBatch>" + val.valueID,
                    type: "sap.ui.model.odata.type.Date",
                    constraints: { displayFormat: "Date" },
                  },
                });
              } else {
                setRow = new sap.m.Text({
                  text: {
                    path: "GRBatch>" + val.valueID,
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
                { path: "GRBatch>GI" },
                { path: "GRBatch>GI_CANCEL" },
                { path: "GRBatch>CancelConfirm" },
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
      formateReasonDes: function (sReason) {
        var oModel = this.getView().getModel("GRBatch");
        var getReason = oModel.getProperty("/ReasonMovement");
        var filterReason = getReason.find(reason => reason.ReasonMvt === sReason);
        if (filterReason) {
          return filterReason.ReasonMvtDesc
        } else {
          return "";
        }

      },
      visibleConvert: function (sType, sQty, sActual, sConvertQty, sParallelQty, sCWM, sUnit, sBaseUnit, sConvertUnit, sParallelUoM, sScreenType) {
        var result = "";
        if (sCWM === true && sParallelUoM === "KG") {
          result = sParallelQty
        } else {
          result = sConvertQty
        }
        return result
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
              resolve(oData.Batch);
            },
            error: (oError) => {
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
          var Density = await getDensity;

          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            if (parseFloat(Density) > 0) {
              batchDialogModel.setProperty("/DensityLast", Density);
            } else {
              var getDenStandard = new Promise((resolve, reject) => {
                var setPath =
                  "/GetStdDensitySet(Material='" +
                  this._PassDB.ProductCode +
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

              batchDialogModel.setProperty(
                "/DensityLast",
                await getDenStandard
              );
            }

            // batchDialogModel.setProperty("/Density", Density);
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

      _setFormatForm: function (oContext, sType) {
        var getSelectedIcontab = this.getView().byId("ScreenType");
        var MRPController = getSelectedIcontab.getSelectedKey();
        var result = GRForm.findFormName(MRPController);
        var fElements = [];
        var element;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([keyForm, valueForm]) => {
            element = this._detectBidingID(valueForm, oContext, sType, 0);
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

        return transformedArray;
      },

      _detectBidingID: function (oValForm, oContext, sType, sIndex) {
        var result, oInputHelp;
        var getGI = oContext.GI;
        var setEnable = true;
        if (getGI !== true) {
          setEnable = true;
        }
        var setUnit;

        setUnit = { path: "/Unit" };
        switch (oValForm.valueID) {
          case "Location":
            oInputHelp = new Input({
              enabled: setEnable,
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "GRBatch>/StorageListGR",
                template: new sap.ui.core.Item({
                  text: "{GRBatch>StorageLocation}",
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
            oInputHelp = new Input({
              enabled: this._PassDB.BatchFlag,
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "GRBatch>/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{GRBatch>Batch}",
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
            var setFeild = [];
            setFeild = [
              new Input({
                value: {
                  path: "/Qty", type: 'sap.ui.model.type.Float'
                },
                change: function (oEvent) {
                  this.onSubmit(oEvent, 'Qty', sType, sIndex);
                }.bind(this),
                liveChange: function (oEvent) {
                  this.onChange(oEvent, 'Qty', sType, sIndex);
                }.bind(this),
                enabled: {
                  parts: [
                    {
                      value: "Qty",
                    },
                    {
                      value: "Enabled",
                    },
                    {
                      path: callFunction.formatPath("02", sType, "ScreenType"),
                    },
                    {
                      path: callFunction.formatPath("02", sType, "SelectUnit"),
                    },
                    {
                      path: callFunction.formatPath("02", sType, "Unit"),
                    },
                    {
                      path: callFunction.formatPath("02", sType, "ParallelUoM"),
                    },
                    {
                      path: callFunction.formatPath("02", sType, "ConvertUnit"),
                    },
                    {
                      path: callFunction.formatPath("02", sType, "CWM"),
                    },
                  ],
                  formatter: this.visibleFieldInput.bind(this)
                },
                editable: true,
                description: setUnit,
                fieldWidth: "60%",
              }),
            ];

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: setFeild,
            });
            break;
          case "WithdrawalQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: { path: "GRBatch>/GR/WithdrawalQty", type: 'sap.ui.model.type.Float' },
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
                  value: { path: "GRBatch>/GR/RequirementQty", type: 'sap.ui.model.type.Float' },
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
                    path: "/MeterBefore", type: 'sap.ui.model.type.Float'
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'MeterBefore', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'MeterBefore', sType, sIndex);
                  }.bind(this),
                  // type: "Number",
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
                    path: "/MeterAfter", type: 'sap.ui.model.type.Float'
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'MeterAfter', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'MeterAfter', sType, sIndex);
                  }.bind(this),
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
                    path: "/DensityLast", type: 'sap.ui.model.type.Float'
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
                    path: "/Temperature", type: 'sap.ui.model.type.Float',
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'Temperature', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'Temperature', sType, sIndex);
                  }.bind(this),
                  // type: "Number",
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
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: {
                parts: [
                  {
                    value: "ConvertQty",
                  },
                  {
                    value: "Visible",
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: [
                new Input({
                  value: {
                    path: callFunction.formatPath("02", sType, "ConvertQty"), type: 'sap.ui.model.type.Float'
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'ParallelQty', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'ParallelQty', sType, sIndex);
                  }.bind(this),
                  // type: "Number",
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
                  change: function (oEvent) {
                    this.onSelectUom(oEvent, 'ConvertQty', sIndex, sType);
                  }.bind(this),
                  selectedKey: {
                    parts: [
                      { value: "ConvertQty" },
                      { path: callFunction.formatPath("02", sType, "ConvertUnit") },
                      { path: callFunction.formatPath("02", sType, "ParallelUoM") },
                      { path: callFunction.formatPath("02", sType, "CWM") },
                      { path: callFunction.formatPath("02", sType, "ScreenType") },
                      { path: callFunction.formatPath("02", sType, "Unit") },
                      { path: callFunction.formatPath("02", sType, "BaseUnit") },
                    ],
                    formatter: this._setUnitUom.bind(this),
                  },
                  items: {
                    path: "GRBatch>/unitList",
                    template: new sap.ui.core.Item({
                      key: "{GRBatch>UoM}",
                      text: "{GRBatch>UoM}",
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
                    path: "/DipBefore", type: 'sap.ui.model.type.Float'
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'DipBefore', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'DipBefore', sType, sIndex);
                  }.bind(this),
                  // valueLiveUpdate: true,
                  // type: "Number",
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
                    path: "/DipAfter", type: 'sap.ui.model.type.Float'
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'DipAfter', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'DipBefore', sType, sIndex);
                  }.bind(this),
                  // valueLiveUpdate: true,
                  // type: "Number",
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
                    path: "/TempBefore", type: 'sap.ui.model.type.Float'
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'TempBefore', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'TempBefore', sType, sIndex);
                  }.bind(this),
                  // type: "Number",
                  // valueLiveUpdate: true,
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
                    path: "/TempAfter", type: 'sap.ui.model.type.Float'
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'TempAfter', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'TempAfter', sType, sIndex);
                  }.bind(this),
                  // type: "Number",
                  // valueLiveUpdate: true,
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
                path: "/LastBatch", type: 'sap.ui.model.type.Float'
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
                        path: "/DensityLast",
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
                        path: "/DensityLast",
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
                        path: "/DensityLast",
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
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],
                    formatter: this.convertVolumnObs.bind(this),
                  },
                  // valueLiveUpdate: true setUnit,
                  enabled: false,
                  description: "L",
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
          case "ParallelQty":
            var setFieldConvert = [];
            var convertInput = new Input({
              value: {
                path: callFunction.formatPath("02", sType, "ParallelQty"),
                // formatter: this.visibleConvert.bind(this),
              },
              liveChange: function (oEvent) {
                this.onChange(oEvent, 'ParallelQty', sType, sIndex);
              }.bind(this),
              // type: "Number",
              // valueLiveUpdate: true,
              enabled: {
                parts: [
                  {
                    value: "ParallelQty",
                  },
                  {
                    value: "Enabled",
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
            });
            convertInput.bindProperty("description", {
              path: callFunction.formatPath("02", sType, "ParallelUoM"),
            });
            convertInput.setFieldWidth("60%");
            setFieldConvert.push(convertInput);


            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: setFieldConvert,
              visible: {
                parts: [
                  {
                    value: "ParallelQty",
                  },
                  {
                    value: "Visible",
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              }
            });
            break;
          case "ReasonMovent":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.Select({
                  selectedKey: { path: "/ReasonMvt" },
                  items: {
                    path: "GRBatch>/ReasonMovement",
                    template: new sap.ui.core.Item({
                      key: "{GRBatch>ReasonMvt}",
                      text: "{GRBatch>ReasonMvtDesc}",
                    })
                  },
                  enabled: true,
                }),
              ],
            });
            break;
          case "SelectUnit":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: {
                parts: [
                  {
                    value: "SelectUnit",
                  },
                  {
                    value: "Visible",
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("02", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: [
                new sap.m.RadioButtonGroup({
                  selectedIndex: {
                    parts: [{ path: callFunction.formatPath("02", sType, "Unit") },
                    { path: callFunction.formatPath("02", sType, "ConvertUnit") },
                    { path: callFunction.formatPath("02", sType, "ParallelUoM") },
                    { path: callFunction.formatPath("02", sType, "SelectUnit") }],
                    formatter: this.setSelectUnit.bind(this),
                  },
                  select: function (oEvent) {
                    this.onSelectUnit(oEvent, 'SelectUnit', sIndex, sType);
                  }.bind(this),
                  columns: 1,
                  buttons: [
                    new sap.m.RadioButton({
                      text: { path: callFunction.formatPath("02", sType, "Unit") },
                    }),
                    new sap.m.RadioButton({
                      text: {
                        parts: [
                          { value: "SelectUnit" },
                          { path: callFunction.formatPath("02", sType, "ConvertUnit") },
                          { path: callFunction.formatPath("02", sType, "ParallelUoM") },
                          { path: callFunction.formatPath("02", sType, "CWM") },
                          { path: callFunction.formatPath("02", sType, "ScreenType") },
                          { path: callFunction.formatPath("02", sType, "Unit") },
                          { path: callFunction.formatPath("02", sType, "BaseUnit") },
                        ],
                        formatter: this._setUnitUom.bind(this),
                      }
                    }),
                  ]

                })
              ],
            });
            break;
        }

        return result;
      },
      visibleFieldInput: function (sProperty, sUse, sScreenType, sSelectUnit, sUnit, sParallelUoM, sConvertUnit, sCWM) {
        var result;
        try {
          if (sProperty === "Qty") {
            if (sUse === "Enabled") {
              if (sSelectUnit === sUnit) {
                result = true
              } else {
                result = false
              }
            } else if (sUse === "Visible") {
              return true
            }

          } else if (sProperty === "ConvertQty") {

            if (sUse === "Enabled") {
              if (sSelectUnit === sConvertUnit) {
                result = true
              } else {
                result = false
              }
            } else if (sUse === "Visible") {
              if (sCWM === true && sParallelUoM === "KG") {
                result = false
              } else {
                if (sCWM === false && sConvertUnit.length > 0) {
                  result = true;
                } else {
                  result = false;
                }
              }

            }
          } else if (sProperty === "ParallelQty") {
            if (sUse === "Enabled") {
              if (sSelectUnit === sParallelUoM) {
                result = true
              } else {
                result = false
              }
            } else if (sUse === "Visible") {
              if (sCWM === true && sParallelUoM === "KG") {
                result = true
              } else {
                result = false
              }
            }

          } else if (sProperty === "SelectUnit") {
            if (sUse === "Visible") {
              console.log(sConvertUnit)
              console.log(sScreenType)
              if (sScreenType === "01") {
                if (sCWM === true && sParallelUoM === "KG") {
                  result = true;
                } else {
                  if (sCWM === false && sConvertUnit.length > 0) {
                    result = true;
                  } else {
                    result = false;
                  }
                }
              }
            }
          }
          return result;
        } catch {
          return false
        }

      },
      _setUnitUom: function (sType, sConvertUnit, sParallelUoM, sCWM, sScreenType, sUnit, sBaseUnit) {
        var result;
        if (sCWM === true && sParallelUoM === "KG") {
          result = sParallelUoM;

        } else {
          result = sConvertUnit;

        }
        return result;
      },
      setSelectUnit: function (sUnit, sConvertUnit, sParallelUoM, sSelectUnit) {
        if (sSelectUnit === sUnit) {
          return 0
        } else if (sSelectUnit === sConvertUnit || sSelectUnit === sParallelUoM) {
          return 1
        }

      },
      onSelectUnit: function (oEvent, sProperty, sIndex, sType) {
        var getSelectedIndex = oEvent.getSource().getSelectedIndex()
        var batchDialogModel = this.oBatchDialog.getModel();
        var getObj = batchDialogModel.getObject("/");
        if (getSelectedIndex === 0) {
          batchDialogModel.setProperty("/SelectUnit", getObj.Unit);
        } else {
          if (getObj.CWM === true && getObj.ParallelUoM === "KG") {
            batchDialogModel.setProperty("/SelectUnit", getObj.ParallelUoM);
          } else {
            batchDialogModel.setProperty("/SelectUnit", getObj.ConvertUnit);
          }
        }
      },
      onSelectUom: function (oEvent, sType, sIndex) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        var batchDialogModel = this.oBatchDialog.getModel();
        var getObject = batchDialogModel.getObject("/")
        if (sType === "ConvertQty") {
          if (getObject.CWM === true && selectKey === "KG") {
            batchDialogModel.setProperty("/ParallelUoM", selectKey);
            batchDialogModel.setProperty("/ConvertUnit", "");
          } else {
            batchDialogModel.setProperty("/ConvertUnit", selectKey);
            batchDialogModel.setProperty("/ParallelUoM", "");
          }
          this._PassValueToCalConvert(getObject, sIndex, sType)
        }
      },
      _PassValueToCalConvert: function (sGetObj, sIndex, sType) {

        this.calculateConvert(sGetObj.ConvertUnit,
          sGetObj.ParallelUoM,
          sGetObj.Qty,
          sGetObj.Actual,
          sGetObj.ParallelQty,
          sGetObj.ConvertQty,
          sGetObj.CWM,
          sGetObj.Unit,
          sGetObj.Material,
          sGetObj.Plant,
          sGetObj.Batch,
          sGetObj.ScreenType,
          sIndex,
          sType)
      },
      onChange: async function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var batchDialogModel = this.oBatchDialog.getModel();
        var BeforeModel = batchDialogModel.getProperty("/MeterBefore");
        var AfterModel = batchDialogModel.getProperty("/MeterAfter");
        var getScreenType = this._detectScreenType();
        var sNewValue = parseFloat(oEvent.getParameter("value"));
        var getObj = batchDialogModel.getObject("/");
      },
      onSubmit: function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var sNewValue = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var oBindingContext, BatchObj;
        inputControl.setValue(sNewValue)
        console.log(this.oBatchDialog)
        var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
        if (getObject.ScreenType === "01") {
          var setQty;
          setQty = sNewValue;
          if (sProperty === "Qty") {
            if (getObject.Unit === "PC") {
              setQty = parseInt(sNewValue);
            }
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType)


          } else if (sProperty === "ConvertQty") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", setQty);
            batchDialogModel.setProperty("/ConvertQty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType)

          } else if (sProperty === "ParallelQty") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", setQty);
            // batchDialogModel.setProperty("/ParallelQty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType)
          }

        }
        // this._PassValueToCalConvert(getObject, sIndex, sType)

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
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          var getObj = batchDialogModel.getObject("/")
          this.upDateModel(sType, sIndex, "Qty", result);
          this._PassValueToCalConvert(getObj, sIndex, sType)
          // batchDialogModel.setProperty("/Qty", result);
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
              resolve(oData.VolumeObs);
            },
            error: (oError) => {
              reject(0);
            },
          });
        });
        var result = await getObs;

        return result;
      },
      calculateConvert: async function (
        sConvertUnit,
        sParallelUoM,
        sQty,
        sActual,
        sParallelQty,
        sConvertQty,
        sCWM,
        sUnit,
        sMat,
        sPlant,
        sBatch,
        sScreenType,
        sIndex,
        sType
      ) {
        var setUnitOut;
        var setUnitIn = sUnit;
        var setQty = sQty;
        if (parseFloat(sQty) === 0) {
          if (sCWM === true && sParallelUoM === "KG") {
            setUnitIn = sParallelUoM
            setQty = sParallelQty;
          } else {
            setUnitIn = sConvertUnit
            setQty = sConvertQty;
          }
          setUnitOut = sUnit
        } else {
          if (sCWM === true && sParallelUoM === "KG") {
            setUnitOut = sParallelUoM
          } else {
            setUnitOut = sConvertUnit
          }
        }

        var conVertUnit = await this.convertUom(
          sMat,
          sPlant,
          sBatch,
          setUnitIn,
          setUnitOut,
          parseFloat(setQty),
          0
        );
        console.log(conVertUnit)
        if (typeof this.oBatchDialog !== "undefined") {
          if (parseFloat(sQty) === 0) {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Unit", setUnitOut);

          } else {
            if (sCWM === true && setUnitOut === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertUnit);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", setUnitOut);
            } else {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertUnit);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", setUnitOut);
            }
          }

        }

        return conVertUnit;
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
          console.log(setPath)
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              resolve(oData.QuantityOut);
            },
            error: (oError) => {
              reject(0);
            },
          });
        });
        var result = await getConvertQty;

        return result;
      },
      onValueHelpStorage: function (oEvent) {
        var sInputValue = oEvent.getSource().getValue();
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
            }
          }


        }

      },

      _onFilterConfirm: async function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        var batchDialogModel = this.oBatchDialog.getModel();
        var getObject, setPath, setType, getSelected;
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oSelectedItem) {
          getSelected = oSelectedItem[0].getObject();
          setPath = 0;
          setType = "Edit";

          getObject = callFunction.getDataModel(this.oBatchDialog, setType, setPath);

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
        var GRBatchPage = this.getView().byId("GRBatch"),
          footerState = GRBatchPage.getShowFooter() ? false : true;
        GRBatchPage.setShowFooter(footerState);
      },
      _handleCancel: function (oEvent) {
        var GRBatchPage = this.getView().byId("GRBatch"),
          footerState = GRBatchPage.getShowFooter() ? false : true;
        GRBatchPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("GRBatch");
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
        var getTable = this.getView().byId("tableGRBatch");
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
        var oModel = this.getView().getModel("GRBatch");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oContext = oButton.getBindingContext("GRBatch");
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

                that._oModel.create(
                  "/CancelDocumentSet",
                  {
                    ItemSet: [cancelObj],
                  },
                  {
                    success: function (data) {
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
        var getList = this.getView().byId("tableGRBatch");
        var aSelectedItems = getList.getSelectedItems();
        var oModel = this.getView().getModel("GRBatch");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var upDateList = [];
        var deleteTemp = [];
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var ComponentList = oModel.getProperty("/ComponentList");
        var PostDate = Fragment.byId(
          this.createId("PostingDateDialog"),
          "PostingDate"
        ).getDateValue();
        aSelectedItems.forEach(function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("GRBatch");
          var oSelectedObject = oContext.getObject();

          var copieObject = {
            ...oSelectedObject,
          };
          copieObject.PostingDate = formatDateInput.DateFormat(PostDate);
          copieObject.Density = copieObject.Density.toString();
          copieObject.DensityLast = copieObject.DensityLast.toString();
          copieObject.Actual = copieObject.Actual.toString();
          copieObject.MeterAfter = copieObject.MeterAfter.toString();
          copieObject.MeterBefore = copieObject.MeterBefore.toString();
          copieObject.NetQty = copieObject.NetQty.toString();
          copieObject.PartFull = copieObject.PartFull.toString();
          copieObject.Qty = copieObject.Qty.toString();
          copieObject.VolumeObs = copieObject.VolumeObs.toString();
          // copieObject.ParallelQty.toString()
          copieObject.ParallelQty = copieObject.ParallelQty.toString();
          copieObject.ConvertQty = copieObject.ConvertQty.toString();
          copieObject.Temperature = copieObject.Temperature.toString();
          copieObject.LossGainQty = copieObject.LossGainQty.toString();
          copieObject.EstimateQty = copieObject.EstimateQty.toString();
          copieObject.DipBefore = copieObject.DipBefore.toString();
          copieObject.DipAfter = copieObject.DipAfter.toString();
          copieObject.TempBefore = copieObject.TempBefore.toString();
          copieObject.TempAfter = copieObject.TempAfter.toString();
          copieObject.QtyObsBefore = copieObject.QtyObsBefore.toString();
          copieObject.QtyObsAfter = copieObject.QtyObsAfter.toString();
          if (oType == "Cancel") {
            if (oSelectedObject.GI == true) {
              copieObject["GI_CANCEL"] = true;
              // delete copieObject.temp;
              upDateList.push(copieObject);
            } else {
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
                  deleteTemp.push(oSelectedObject)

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

                }
              } else if (oType == "Post") {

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
                  if (copieObject.ParallelUoM && parseFloat(copieObject.ParallelQty) === 0) {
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
                    console.log(oMessage)
                    getNotis.push(oMessage);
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
          }
        });

        if (deleteTemp.length === aSelectedItems.length) {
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
        console.log(getNotis)
        Promise.all(upDateList)
          .then(async function (aData) {
            var postArray = aData.filter((element) => element !== null);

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
            else {
              that._handleRefresh(oModel);
            }
          })
          .catch(function (err) { });

      },
      doMessageboxAction: function (item, oSelectedObject) {
        var oModel = this.getView().getModel("GRBatch");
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
        //reason
        //actual
        const count = event.getParameter("total");
        getlistTitle.setText("Batch List(" + count + ")");
      },
    });
  }
);
