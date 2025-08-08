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
    customFormat,
    callFunction
  ) {
    "use strict";
    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
    return BaseController.extend("zppe0021.controller.GRUsed.GRBatchUsed", {
      formatter: customFormat,
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          GRUsed: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageListGR: [],
          BatchHelpMCH1: [],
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
          name: "zppe0021.view.fragment.filterBatchMCH1",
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
        this._PassDB = oLocalStorage.get("ObjModel");

        this._POModel = oLocalStorage.get("ListPOModel");

        this._TempModel = oLocalStorage.get("TempModel").GRUsed;

        this.haveReqQty = parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this._onClearMsg();
        this._reFetchOrder("Init");
      },
      _reFetchOrder: async function (sType) {
        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/PO", this._ListPO);
        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ];


        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          setFilter
        );
        var that = this;
        getOdata
          .then(
            function (data) {

              var getData = data.results;
              if (getData.length > 0) {
                var OriginObject = getData.find(item => item.ProductionOrder === that._POId);
                if (OriginObject) {
                  that._PassDB = OriginObject;

                  oModel.setProperty("/GRUsed", OriginObject);
                }

              }
              that._refreshView(sType);

            }.bind(this)
          )
          .catch(function (oError) {

            that._refreshView(sType);

          });




      },
      _refreshView: function (sType) {

        this.getTable = this.getView().byId("tableGRBatchUsed");
        this.getTable.setBusy(true);
        this.BtnAdd = this.getView().byId("AddBatchBtn");
        this.BtnAdd.setBusy(true);
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();

        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);


        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "05"),
          new Filter("Material", "EQ", this._PCId),
          new Filter("OrderItem", "EQ", this._PassDB.OrderItem),
        ];
        var filterHelpBatch = [
          // new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
          // new Filter("Batch", "NE", "DAMAGE"),
        ];
        var filterSloc = [
          new Filter("Plant", "EQ", this._PlantId),

        ];
        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getBatchHelpList = this.fetchOdata("BatchHelp1Set", filterHelpBatch);
        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);

        var setSlocHelp = this.fetchOdata("SlocHelpSet", filterSloc);
        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PCId),
        ]);

        var oDataPromises = [
          setSlocHelp,
          getBatchHelpList,
          getProductList,
          getUnit,
          getOdata,
        ];

        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;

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
            oModel.setProperty("/BatchHelpMCH1", [...batchDB]);

            var TableFilterBatch = Fragment.byId(
              that.createId("filterBatch"),
              "BatchpMCHDialog"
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


            that.getTable.setBusy(false);

            var Order = that._POId,
              Material = that._PCId,
              filterTemp = ComponentTemp.filter(function (component) {
                return (
                  component.Order === Order && component.Material === Material
                );
              });
            var addTempToDataCopie = [...oDataDB].concat([...filterTemp]);
            oModel.setProperty("/PO", that._POId);
            // oModel.setProperty("/GRUsed", that._PassDB);
            oModel.setProperty("/ComponentList", addTempToDataCopie);

            var getSelectedIcontab = that.getView().byId("ScreenType");
            that._setBidingForm(getSelectedIcontab.getSelectedKey());
            that.BtnAdd.setBusy(false);

          })
          .catch(function (error) {
            MessageBox.error(error);
            console.error(error);
            // Handle error if any of the OData requests fail
          });


      },

      getBatchStatus: async function (sScreenType, sItemNo, sType) {

        const oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "05"),
          new Filter("Material", "EQ", this._PCId),
          new Filter("OrderItem", "EQ", this._PassDB.OrderItem),

          
        ];
        if (sType === true) {

        } else {
          oFilter.push(new Filter("ScreenType", "EQ", sScreenType));
          oFilter.push(new Filter("ItemNo", "EQ", sItemNo));
        }

        //110000003794
        try {
          const getItemBatch = await this.fetchOdata("ZPPE002LogSet", oFilter);
          return getItemBatch;
        } catch (err) {
          console.error('Error:', err);
          return { results: [] }; // Return an empty array if there's an error
        }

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
        oVal["ItemSet"].forEach(function (sObj, index) {
          // delete sObj.default
          delete sObj.EditState;
          delete sObj.temp;
        })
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
                  key: item.Order + item.Material + item.ItemNo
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
          GR: tempModel.GR,
          GRUsed: sTenp,
          Flushing: tempModel.Flushing,
          TimeCon: tempModel.TimeCon,
          Damage: tempModel.Damage,
        });
      },

      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("GRBatchUsed");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },

      onSelectionChange: async function (oEvent) {
        let  oTable;
        if(oEvent.getSource &&  oEvent.getSource()){
          oTable = oEvent.getSource();
        }else{
          oTable = oEvent;
        }
        var aSelectedItems = oTable.getSelectedItems();
        let getObject, BatchStatus;
        let that = this;
        aSelectedItems.forEach(async function (oSelectedItem) {
          var oContext = oSelectedItem.getBindingContext("GRBatchUsed");
          getObject = oContext.getObject();
          if (getObject.temp === true) {
            getObject = getObject;
          } else {
            BatchStatus = await that.getBatchStatus(getObject.ScreenType, getObject.ItemNo, false);
            if (BatchStatus.results.length > 0) {
              getObject = BatchStatus.results[0];
            } else {
              getObject = getObject;
            }
          }

          if (getObject.GI === true || getObject.GI_CANCEL === true) {
            oSelectedItem.setSelected(false);
          } else {
          }
          // var getApprove = oContext.getProperty("GI");
          // var getCanncel = oContext.getProperty("GI_CANCEL");
          // if (getApprove === true || getCanncel === true) {
          //   oSelectedItem.setSelected(false);
          // }
        });
      },
      _onItemPress:async function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GRBatchUsed");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        let getObject = oCell.getObject();
        if (getObject.temp === true) {
          getObject = getObject;

        } else {
          const BatchStatus = await this.getBatchStatus(getObject.ScreenType, getObject.ItemNo, false);
          if (BatchStatus.results.length > 0) {
            getObject = BatchStatus.results[0];
          }
        }

        // var getApprove = oCell.getProperty("GI");
        // var getCanncel = oCell.getProperty("GI_CANCEL");
        if (getObject.GI === true || getObject.GI_CANCEL  === true) {
          MessageBox.warning(
            "รายการนี้มีการนำไปออกเอกสารแล้วไม่สามารถแก้ไขได้"
          );
           this._reFetchOrder("Refresh");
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
        var getUnitUom = sModel.getProperty("/unitList");
        var productCodeList = sModel.getProperty("/ProductCodeList");
        var setConvertUnit = "";
        var setParallelUom = "";
        var getConvertList = getUnitUom.find((obj) => obj.UoM !== this._PassDB.Unit);


        if (this._PassDB.CWM === true) {
          setParallelUom = "KG";
        } else {
          if (getConvertList) {
            setConvertUnit = getConvertList.UoM;

          }
        }

        // var filteredProducts = productCodeList.find(
        //   (product) =>
        //     product.ProductCode === this._PCId
        // );

        // var setMatGrp, setProdnSup;
        // if (filteredProducts) {
        //   setMatGrp = filteredProducts.MatGrp
        //   setProdnSup = filteredProducts.ProdnSup
        // } else {
        //   setMatGrp = "";
        //   setProdnSup = "";
        // }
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
          ConvertUnit: setConvertUnit,
          VolumeObs: "0.000",
          ParallelQty: "0.000",
          ParallelUoM: setParallelUom,
          OrderItem: this._PassDB.OrderItem,
          ReasonMvt: "",
          SelectUnit: this._PassDB.Unit,
          BatchFlag: this._PassDB.BatchFlag,
          temp: true,
        };
        return { ...defaultBatch }
      },
      _onAddBatch: async function () {
        var oModel = this.getView().getModel("GRBatchUsed");
        var newBatch = this._BlankBatch("AddNew", oModel);
        newBatch.ScreenType = this._detectScreenType();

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
        BatchObj.Qty = parseFloat(BatchObj.Qty);
        var oModel = this.getView().getModel("GRBatchUsed");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var BatchHelpList = oModel.getProperty("/BatchHelpMCH1");
        var checkValidate = [];
        var StroageLocation = this._FormElement(sForm, 0, 0);
        var BatchNo = this._FormElement(sForm, 0, 1);
        var Qty = this._FormElement(sForm, 0, 4);
        var that = this;
        Qty.onChange();

        var checkBatch;
        checkBatch = BatchHelpList.find(obj => obj.Batch === BatchObj.Batch);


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

        this._PassValueToCalConvert(BatchObj, 0, sType);

        if (this._PassDB.BatchFlag == true) {
          if (BatchObj.Batch !== "") {
            if (checkBatch) {
              BatchNo.setValueState("None");
              checkValidate.push(true);
              that._createBatch(checkValidate, BatchObj, oModel, sType);
            } else {

              BatchNo.setValueState("Error");
              BatchNo.setValueStateText("โปรดระบุ Batch No.");
              MessageBox.warning("ไม่มี Batch No. นี้ในรายการ", {
                actions: ["Add", MessageBox.Action.CANCEL],
                emphasizedAction: "Add",
                // details: formatText,
                onClose: function (sAction) {
                  if (sAction === "Add") {
                    that._createBatch(checkValidate, BatchObj, oModel, sType);

                  } else {
                  }
                }
              });
            }

          } else {
            BatchNo.setValueState("Error");
            BatchNo.setValueStateText("โปรดระบุ Batch No.");

            checkValidate.push(false);
          }
        } else {
          that._createBatch(checkValidate, BatchObj, oModel, sType);
        }


      },
      _createBatch: async function (sCheckValidate, sBatchObj, sOModel, sType) {
        var oModel = sOModel;

        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var BatchObj = sBatchObj;
        var checkValidate = sCheckValidate;

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          this.oBatchDialog.setBusy(true);

          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            var oModel = this.getView().getModel("GRBatchUsed");
            await this._TimeOutToCalConvert(BatchObj, 0, sType);
            var getObjectUpdate = callFunction.getDataModel(this.oBatchDialog, sType, 0);
            getObjectUpdate.EditState = true;
            // BatchObj["EditState"] = true;

            oModel.setProperty(getPath, getObjectUpdate);

            oModel.refresh(true);
            this.oBatchDialog.setBusy(false);
            this.oBatchDialog.close();
          } else if (sType === "New") {
            await this._TimeOutToCalConvert(BatchObj, 0, sType);
            var getObjectUpdate = callFunction.getDataModel(this.oBatchDialog, sType, 0);
            // BatchObj.Actual = BatchObj.Qty;
            ComponentList.push(getObjectUpdate);
            this._TempModel.push(getObjectUpdate)
            this._UpdateTemp(this._TempModel);

            oModel.refresh(true);
            this.oBatchDialog.setBusy(false);
            this.oBatchDialog.close();
          }
        }

      },
      _onActivateInput: function (event) {
        var addBatchModel = this.oBatchDialog.getModel();
        var BatchObj = addBatchModel.getObject("/");
        var sForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );
        var StroageLocation, BatchNo, Qty, DipBefore, DipAfter, TempBefore, TempAfter
        StroageLocation = this._FormElement(sForm, 0, 0);
        BatchNo = this._FormElement(sForm, 0, 1);
        Qty = this._FormElement(sForm, 0, 4);
        Qty.onChange()
      },
      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },

      _FormElement: function (SForm, sIndex1, sIndex2) {
        // 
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

      },

      _setBidingForm: function (sMRP) {
        var oModel = this.getView().getModel("GRBatchUsed");
        var OrderStatus = oModel.getProperty("/GRUsed/OrderStatus");
        // var setTableType = OrderStatus !== 'TECO' ? "DetailAndActive" : "Inactive";
        var setTableType = (OrderStatus !== 'TECO' && OrderStatus !== 'CLSD') ? "DetailAndActive" : "Inactive";


        var oTable = this.getView().byId("tableGRBatchUsed");
        oTable.setMode("MultiSelect");

        var EditBtn = this.getView().byId("EditBtn"),
          DeleteBtn = this.getView().byId("DeleteBtn")
        EditBtn.setVisible(false);
        DeleteBtn.setVisible(true);

        oTable.removeAllColumns();
        var getColumns = this.createColumnTable("Column", sMRP);
        Object.entries(getColumns).forEach(([key, value]) => {
          oTable.addColumn(value);
        });
        var getRows = this.createColumnTable("Row", sMRP);
        oTable.bindAggregation("items", {
          path: "GRBatchUsed>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: setTableType,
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

            var setUnit;

            setUnit = { path: "GRBatchUsed>Unit" };
            if (val.unit == true) {
              if (val.valueID === "RequirementQty") {
                setRow = new sap.m.ObjectNumber({
                  number: this._PassDB.RequirementQty,
                  unit: setUnit,
                });
              } else if (val.valueID === "WithdrawalQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatchUsed>/GRUsed/RequirementQty", type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma
                  },
                  unit: setUnit,
                });
              } else if (val.valueID === "ParallelQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: 'GRBatchUsed>ParallelQty', type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma
                  },
                  unit: {
                    path: 'GRBatchUsed>ParallelUoM'
                  },
                });
              } else if (val.valueID === "ConvertQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: 'GRBatchUsed>ConvertQty',
                    type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma

                  },
                  unit: {
                    path: 'GRBatchUsed>ConvertUnit'

                  },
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
              if (val.valueID === "ItemNo") {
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
              } else if (val.valueID === "SelectUnit") {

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
            enabled: {
              path: "GRBatchUsed>/PO/OrderStatus",
              formatter: function (value) {
                if (value === "TECO" || value === "CLSD") {
                  return false;

                } else {
                  return true;
                }
              }
            },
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
          if (GI_CANCEL === false && CancelConfirm === false) {
            return true;
          } else if (GI_CANCEL === true && CancelConfirm === false) {
            return false;
          } else if (GI_CANCEL === true && CancelConfirm === true) {
            return false;
          }
        } else {
          return false;
        }
      },
      highlightFormatter: function (sGI, GI_CANCEL, CancelConfirm, sTemp) {
        if (sTemp === true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI === true) {
            if (GI_CANCEL === false && CancelConfirm === false) {
              return sap.ui.core.MessageType.Success;
            } else if (GI_CANCEL === true && CancelConfirm === false) {
              return sap.ui.core.MessageType.Warning;
            } else if (GI_CANCEL === true && CancelConfirm === true) {
              return sap.ui.core.MessageType.Error;
            }
          } else {
            if (GI_CANCEL === false && CancelConfirm === false) {
              return sap.ui.core.MessageType.Warning;
            } else {
              return sap.ui.core.MessageType.Error;
            }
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
              if (GI_CANCEL === false && CancelConfirm === false) {
                return "Approved";
              } else if (GI_CANCEL === true && CancelConfirm === false) {
                return "Pending Cancel";
              } else if (GI_CANCEL === true && CancelConfirm === true) {
                return "Cancel";
              }
            } else {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return "Pending";
              } else {
                return "Reject";
              }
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
            encodeURIComponent(sProductCode) +
            "',Plant='" +
            encodeURIComponent(sPlant) +
            "',StorageLocation='" +
            encodeURIComponent(sSloc) +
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
              encodeURIComponent(Material) +
              "',Plant='" +
              encodeURIComponent(Plant) +
              "',Batch='" +
              encodeURIComponent(Batch) +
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
              encodeURIComponent(Material) +
              "',Plant='" +
              encodeURIComponent(Plant) +
              "',Batch='" +
              encodeURIComponent(Batch) +
              "',StorageLocation='" +
              encodeURIComponent(Location) +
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
              encodeURIComponent(Material) +
              "',Plant='" +
              encodeURIComponent(Plant) +
              "',Batch='" +
              encodeURIComponent(Batch) +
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
                encodeURIComponent(Material) +
                "',Plant='" +
                encodeURIComponent(Plant) +
                "',Batch='" +
                encodeURIComponent(Batch) +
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

        setUnit = { path: "/Unit" };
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
              suggestionItemSelected: function (oEvent) {
                this.onChangeSloc(oEvent, sType, sIndex);
              }.bind(this),
              liveChange: function (oEvent) {
                this.onChangeSloc(oEvent, sType, sIndex);
              }.bind(this),
              change: function (oEvent) {
                this.onChangeSloc(oEvent, sType, sIndex);
              }.bind(this),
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
                path: "GRBatchUsed>/BatchHelpMCH1",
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
              suggestionItemSelected: function (oEvent) {
                this.onChangeBatch(oEvent, sType, sIndex);
              }.bind(this),
              liveChange: function (oEvent) {
                this.onChangeBatch(oEvent, sType, sIndex);
              }.bind(this),
              change: function (oEvent) {
                this.onChangeBatch(oEvent, sType, sIndex);
              }.bind(this),
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });

            break;
          case "Qty":
            var setFeild = [
              new Input({
                value: {
                  path: "/Qty", type: 'sap.ui.model.type.Float',
                  formatOptions: customFormat.formatComma(),
                  constraints: customFormat.formatConstraint()
                },
                change: function (oEvent) {
                  this.onSubmit(oEvent, 'Qty', sType, sIndex);
                }.bind(this),
                liveChange: function (oEvent) {
                  this.onChange(oEvent, 'Qty', sType, sIndex);
                }.bind(this),
                // type: "Number",
                // valueLiveUpdate: true,
                enabled: {
                  parts: [
                    {
                      value: "Qty",
                    },
                    {
                      value: "Enabled",
                    },
                    {
                      path: callFunction.formatPath("05", sType, "ScreenType"),
                    },
                    {
                      path: callFunction.formatPath("05", sType, "SelectUnit"),
                    },
                    {
                      path: callFunction.formatPath("05", sType, "Unit"),
                    },
                    {
                      path: callFunction.formatPath("05", sType, "ParallelUoM"),
                    },
                    {
                      path: callFunction.formatPath("05", sType, "ConvertUnit"),
                    },
                    {
                      path: callFunction.formatPath("05", sType, "CWM"),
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
                  value: { path: "GRBatchUsed>/GRUsed/WithdrawalQty", type: 'sap.ui.model.type.Float' },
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
                  value: { path: "GRBatchUsed>/GRUsed/RequirementQty", type: 'sap.ui.model.type.Float' },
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
          case "ParallelQty":
            var setFieldConvert = [];
            var convertInput = new Input({
              value: {
                path: callFunction.formatPath("05", sType, "ParallelQty"), type: 'sap.ui.model.type.Float'
                , formatOptions: customFormat.formatComma(),
                constraints: customFormat.formatConstraint()
              },
              change: function (oEvent) {
                this.onSubmit(oEvent, 'ParallelQty', sType, sIndex);
              }.bind(this),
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
                    path: callFunction.formatPath("05", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
            });
            convertInput.bindProperty("description", {
              path: callFunction.formatPath("05", sType, "ParallelUoM"),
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
                    path: callFunction.formatPath("05", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              }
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
                    path: callFunction.formatPath("05", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: [
                new Input({
                  value: {
                    path: callFunction.formatPath("05", sType, "ConvertQty"), type: 'sap.ui.model.type.Float'
                    , formatOptions: customFormat.formatComma(),
                    constraints: customFormat.formatConstraint()
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'ConvertQty', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'ConvertQty', sType, sIndex);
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
                      { path: callFunction.formatPath("05", sType, "ConvertUnit") },
                      { path: callFunction.formatPath("05", sType, "ParallelUoM") },
                      { path: callFunction.formatPath("05", sType, "CWM") },
                      { path: callFunction.formatPath("05", sType, "ScreenType") },
                      { path: callFunction.formatPath("05", sType, "Unit") },
                      { path: callFunction.formatPath("05", sType, "BaseUnit") },
                    ],
                    formatter: this._setUnitUom.bind(this),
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
                    path: callFunction.formatPath("05", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("05", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: [
                new sap.m.RadioButtonGroup({
                  selectedIndex: {
                    parts: [{ path: callFunction.formatPath("05", sType, "Unit") },
                    { path: callFunction.formatPath("05", sType, "ConvertUnit") },
                    { path: callFunction.formatPath("05", sType, "ParallelUoM") },
                    { path: callFunction.formatPath("05", sType, "SelectUnit") }],
                    formatter: this.setSelectUnit.bind(this),
                  },
                  select: function (oEvent) {
                    this.onSelectUnit(oEvent, 'SelectUnit', sIndex, sType);
                  }.bind(this),
                  columns: 1,
                  buttons: [
                    new sap.m.RadioButton({
                      text: { path: callFunction.formatPath("05", sType, "Unit") },
                    }),
                    new sap.m.RadioButton({
                      text: {
                        parts: [
                          { value: "SelectUnit" },
                          { path: callFunction.formatPath("05", sType, "ConvertUnit") },
                          { path: callFunction.formatPath("05", sType, "ParallelUoM") },
                          { path: callFunction.formatPath("05", sType, "CWM") },
                          { path: callFunction.formatPath("05", sType, "ScreenType") },
                          { path: callFunction.formatPath("05", sType, "Unit") },
                          { path: callFunction.formatPath("05", sType, "BaseUnit") },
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
      onChange: async function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var sNewValue = oEvent.getParameter("value");

        // var sNewValue = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var oBindingContext, BatchObj;


        var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
        if (getObject.ScreenType === "01") {
          var setQty;
          setQty = sNewValue;
          if (sProperty === "Qty") {
            if (getObject.Unit === "PC") {
              setQty = parseInt(sNewValue);
            }
          } else if (sProperty === "ConvertQty") {
          } else if (sProperty === "ParallelQty") {
          }

        }
      },
      onSubmit: function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();


        var cleanedStr = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var sNewValue = parseFloat(cleanedStr).toFixed(3);
        var oBindingContext, BatchObj;
        if (isNaN(sNewValue)) {
          sNewValue = 0.000;
        } else {
          sNewValue = sNewValue;
        }
        inputControl.setValue(sNewValue)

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
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", setQty);
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType)

          } else if (sProperty === "ParallelQty") {

            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", setQty);
            // batchDialogModel.setProperty("/ParallelQty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType)
          }
        }

      },
      _TimeOutToCalConvert: function (sGetObj, sIndex, sType) {
        return new Promise((resolve) => {
          setTimeout(() => {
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
              sGetObj.SelectUnit,
              sIndex,
              sType)
            resolve();
          }, 2000); // 1 second delay
        });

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
          sGetObj.SelectUnit,
          sIndex,
          sType)
      },
      calculateConvert: async function (sConvertUnit, sParallelUoM, sQty, sActual, sParallelQty, sConvertQty, sCWM,
        sUnit,
        sMat,
        sPlant,
        sBatch,
        sScreenType,
        sSelectUnit,
        sIndex,
        sType
      ) {
        var setUnitOut, setUnitIn, setQty;
        if (sScreenType === "01") {
          if (sParallelUoM === sSelectUnit || sSelectUnit === sConvertUnit) {
            if (sCWM === true && sParallelUoM === "KG") {
              setUnitIn = sParallelUoM
              setQty = sParallelQty;
            } else {
              setUnitIn = sConvertUnit
              setQty = sConvertQty;
            }
            setUnitOut = sUnit
          } else if (sUnit === sSelectUnit) {
            if (sCWM === true && sParallelUoM === "KG") {
              setUnitOut = sParallelUoM
            } else {
              setUnitOut = sConvertUnit
            }
            setQty = sQty;
            setUnitIn = sUnit;
          }
        }


        if (setUnitOut) {
          var conVertUnit = await callFunction.convertUom(
            this._oModel,
            sMat,
            sPlant,
            sBatch,
            setUnitIn,
            setUnitOut,
            parseFloat(setQty),
            0,
            true
          );
        }

        if (typeof this.oBatchDialog !== "undefined" && typeof conVertUnit !== "undefined") {
          if (sParallelUoM === sSelectUnit || sSelectUnit === sConvertUnit) {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Unit", setUnitOut);

          } else if (sUnit === sSelectUnit) {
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

          ];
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
        var MaterialFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(new Filter("Description", FilterOperator.Contains, sValue))
          oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
        } else if (oDailogName == "BatchMCH1") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
          oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
          oFilter.push(new Filter("Description", FilterOperator.Contains, sValue));
        }
        MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(MaterialFilter, true);
      },
      _getUpdateStruture: async function (sDailogName, sSetType, sSetPath, sGetObj, sSelected) {
        var oModel = this.getView().getModel("GRBatchUsed");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var getModel = callFunction.getDataModel(this.oBatchDialog, sSetType, sSetPath);
        if (sDailogName === "Code") {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Material", sSelected.ProductCode);
          // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BatchFlag", sSelected.BatchFlag);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MRPController", sSelected.MRPController);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ProdnSup", sSelected.ProdnSup);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MatGrp", sSelected.MatGrp);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "CWM", sSelected.CWM);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Unit", sSelected.Unit);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SelectUnit", sSelected.Unit);
          // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BaseUnit", sSelected.Unit);


        } else if (sDailogName === "Stroage") {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Location", sSelected.StorageLocation);
        } else if (sDailogName == "BatchMCH1") {

          // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Material", sSelected.ProductCode);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Batch", sSelected.Batch);
          // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Location", sSelected.StorageLocation);

          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === getModel.Material
          );
          if (filteredProducts) {
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BatchFlag", filteredProducts.BatchFlag);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MRPController", filteredProducts.MRPController);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ProdnSup", filteredProducts.ProdnSup);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MatGrp", filteredProducts.MatGrp);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "CWM", filteredProducts.CWM);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Unit", filteredProducts.Unit);
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BaseUnit", filteredProducts.Unit);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SelectUnit", filteredProducts.Unit);
            if (filteredProducts.CWM === true && sSelected.UoMParallel === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ParallelUoM", sSelected.UoMParallel);
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ConvertUnit", "");
            } else {
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ParallelUoM", "");
              if (filteredProducts.Unit === sSelected.UoMParallel) {
                // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ConvertUnit", "");
              } else {
                callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ConvertUnit", sSelected.UoMParallel);

              }
            }
          }
          // findLastBatch: async function (sProductCode,sPlant,sSloc) {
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
      onChangeSloc: function (oEvent, sType, sIndex) {
        var oInput = oEvent.getSource();
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
          getInputValue = getInputValue.toUpperCase();
          oInput.setValue(getInputValue);
        }
        callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Location", getInputValue);
      },
      onChangeBatch: async function (oEvent, sType, sIndex) {
        var oInput = oEvent.getSource();
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
          getInputValue = getInputValue.toUpperCase();
          oInput.setValue(getInputValue);
        }

        // callFunction.getDataModel(this.oBatchDialog, setType, setPath);
        var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
        var oModel = this.getView().getModel("GRBatchUsed");
        var BatchList = oModel.getProperty("/BatchHelpMCH1");

        var filteredBatchLists = BatchList.find(
          (product) => product.Batch === getInputValue
        );
        if (filteredBatchLists) {
          this._getUpdateStruture("BatchMCH1", sType, sIndex, getObject, filteredBatchLists);
        } else {
          this._getUpdateStruture("BatchMCH1", sType, sIndex, getObject, { Batch: getInputValue });
          // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Batch", getInputValue);
        }
      },
      _handleEdit: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableGRBatchUsed = this.getView().byId("tableGRBatchUsed");
        tableGRBatchUsed.setMode("MultiSelect");
      },
      _handleDelete: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableGRBatchUsed = this.getView().byId("tableGRBatchUsed");
        tableGRBatchUsed.setMode("Delete");

      },
      onDelete: function (oEvent) {
        var oModel = this.getView().getModel("GRBatchUsed");
        var getNotis = oModel.getProperty("/messageNoti");
        var getDelete = oEvent.getParameters("listItem").listItem;
        var getObject = getDelete.getBindingContext("GRBatchUsed").getObject();
        var tempModel = this._TempModel;

        var that = this;
        if (getObject.GI === true || getObject.GI_CANCEL === true) {
          MessageBox.warning("รายการนี้มีการนำไปออกเอกสารแล้วไม่สามารถลบได้");
           that._reFetchOrder("Refresh");
        } else {
          MessageBox.warning("คุณแน่ใจที่จะลบรายการ" + getObject.ItemNo, {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            emphasizedAction: MessageBox.Action.OK,
            onClose: async function (sAction) {
              if (sAction === "OK") {
                var copieObject = {
                  ...getObject,
                };
                // copieObject.PostingDate = customFormat.DateFormat(PostDate);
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
                copieObject.DeleteFlag = true;
                if (copieObject.temp === true) {
                  var tempKey = copieObject.Order + copieObject.Material + copieObject.ItemNo;
                  var foudObject = tempModel.findIndex(obj => (obj.Order + obj.Material + obj.ItemNo) === tempKey)
                  if (foudObject !== -1) {
                    tempModel.splice(foudObject, 1);
                    that._UpdateTemp(tempModel);
                    getNotis.push({
                      title: "รายการ: " + getObject.ItemNo,
                      subtitle: "",
                      type: MessageType.Success,
                      message: "ลบสำเร็จ",
                      description:
                        "รายการ: " + getObject.ItemNo + "ลบสำเร็จ",
                    });

                    that._handleRefresh(oModel);
                  }


                } else {
                  var result = await that.createOdata(
                    "ZPPE002LogSet",
                    {
                      ItemSet: [copieObject],
                    },
                    "Delete"
                  );
                  result.forEach((msg, index) => {
                    getNotis.push(msg);
                    that._handleRefresh(oModel);
                  });
                }


              }
            },
          });
        }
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

      },
      _ConfirmPostDate: function (oEvent) {
        this.oBatchDialog.close();
        this._handleUpdateOdata("Post");
      },
      _onCancelPost: function (event) {
        this.oBatchDialog.close();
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
                  ScheduledStart: customFormat.DateFormat2(setNewDate),
                  ProductionOrder: oData.Order,
                  TransactionType: oData.TransType,
                  Material: oData.Material,
                  ItemNo: oData.ItemNo,
                  OrderItem: oData.OrderItem,
                  Cancelled: true,
                  ClrCancelled: false,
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
        var getList = this.getView().byId("tableGRBatchUsed");
         await this.onSelectionChange(getList);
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
              if (oType == "Post") {
                // copieObject.PostingDate = oDateFormat.format(new Date());
                copieObject.PostingDate = customFormat.DateFormat(PostDate);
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

                  if (that.haveReqQty === true) {
                    copieObject.BOM = true;
                  } else {
                    copieObject.BOM = false;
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


            if (postArray.length > 0) {
              var result = await that.createOdata(
                "ZPPE002LogSet",
                {
                  ItemSet: postArray,
                },
                oType
              );
              result.forEach((msg, index) => {

                var tempModel = that._TempModel;
                var foudObject = tempModel.findIndex(obj => (obj.Order + obj.Material + obj.ItemNo) === msg.key)

                if (foudObject !== -1) {
                  tempModel.splice(foudObject, 1);
                  that._UpdateTemp(tempModel);
                }
                getNotis.push(msg);
                if (postArray.length == index + 1) {
                  that._handleRefresh(oModel);
                }
              });
            }

          })
          .catch(function (err) {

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
