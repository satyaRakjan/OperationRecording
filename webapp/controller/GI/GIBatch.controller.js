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
    "zppe0021/controller/GI/component/GIForm",
    "sap/ui/model/Sorter",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/m/Column",
    "sap/m/MessageBox",
    "sap/ui/layout/GridData",
    "zppe0021/baseController/formatDateInput",
    "sap/ui/core/format/NumberFormat",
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
    GIForm,
    Sorter,
    library,
    Message,
    Column,
    MessageBox,
    GridData,
    formatDateInput,
    NumberFormat
  ) {
    "use strict";
    var MessageType = library.MessageType;
    var oFloatFormatter = NumberFormat.getFloatInstance({
      maxFractionDigits: 2,
      minFractionDigits: 2,
    });

    return BaseController.extend("zppe0021.controller.GI.GIBatch", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          GI: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
          unitList: [],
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

        this._ProductCodeDialog = Fragment.load({
          id: this.createId("ProductCode"),
          name: "zppe0021.view.fragment.filterProductCode",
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

        this._addManyBatchDialog = Fragment.load({
          id: this.createId("addManyBatchDialog"),
          name: "zppe0021.view.fragment.BatchDialogNetWeight",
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
        this._WC = oEvent.getParameter("arguments").WorkCenter;
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ObjModel");

        this._ListPO = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

        this._OriginOrder = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("OriginOrder");

        this._TempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel").GI;

        this.haveReqQty =
          parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;
        console.log(this._PassDB);
        this._onClearMsg();
        this._refreshView("Init");
      },
      _refreshView: function (sType) {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableGIBatch");
        this.getTable.setBusy(true);

        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);

        var selectMrp = GIForm.findFormName(this._PassDB.MRPController)[0];
        var getSelectedIcontab = this.getView().byId("ScreenType");
        console.log(selectMrp);
        getSelectedIcontab.setSelectedKey(selectMrp.default);

        var defaultBatch = {
          Actual: "0.000",
          BOM: this.haveReqQty,
          Batch: this._PassDB.Batch,
          DeleteFlag: false,
          Density: "0.000",
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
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
          MeterAfter: 0,
          MeterBefore: 0,
          NetQty: "0.000",
          Order: this._POId,
          PartFull: "0.000",
          Plant: this._PlantId,
          PostingDate: "00000000",
          Qty: "0.000",
          OnHand: "0.000",
          Size: "0.000",
          Temperature: "0.00",
          TransType: "01",
          BaseUnit: this._PassDB.BaseUnit,
          Unit: this._PassDB.Unit,
          OrderType: this._ListPO.OrderType,
          ProdnSup: this._PassDB.ProdnSup,
          MatGrp: this._PassDB.MatGrp,
          ScreenType: this._detectScreenType(),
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
          // PlanUoMObserve: "",
          CancelConfirm: false,
          SortString: this._PassDB.SortString,
          OrderItem: this._PassDB.OrderItem,
          SamplingQty: "0.000",
          SamplingUnit: "",
          LossQty: "0.000",
          LossUnit: "",
          QtyObsBefore: "0.000",
          QtyObsAfter: "0.000",
          temp: true,
          default: true,
        };
        console.log(defaultBatch);

        let parts = this._PCId.split("-");

        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "01"),
          new Filter("Material", "EQ", this._PCId),
          new Filter("OrderItem", "EQ", this._PassDB.OrderItem),
        ];
        var filterHelpBatch = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
          new Filter("URStock", "NE", "0.000"),
          new Filter("ProductCode", "StartsWith", parts[0]),
        ];

        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterHelpBatch);

        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "StartsWith", parts[0]),
        ]);
        // ID00833
        var getStorageList = this.fetchOdata("BatchHelpSet", filterHelpBatch);

        var getStockList = this.fetchOdata("StockHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
        ]);

        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PCId),
        ]);

        var setSlocHelp;
        if (this._PassDB.BatchFlag == true) {
          setSlocHelp = getStorageList;
        } else {
          setSlocHelp = getStockList;
        }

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
          .then(async function (results) {
            //Sloc
            var sLocDB = results[0].results;

            oModel.setProperty("/StorageList", sLocDB);
            var TableFilterStroage = Fragment.byId(
              that.createId("filterStroage"),
              "StorageLocationDialog"
            );
            TableFilterStroage.setModel(oModel);

            //Batch
            var batchDB = results[1].results;
            console.log(batchDB);
            oModel.setProperty("/BatchHelpList", [...batchDB]);

            var TableFilterBatch = Fragment.byId(
              that.createId("filterBatch"),
              "BatchNoDialog"
            );
            TableFilterBatch.setModel(oModel);
            //ProduCode
            var ProductCodeDB = results[2].results;
            oModel.setProperty("/ProductCodeList", [...ProductCodeDB]);

            var TableFilterProduct = Fragment.byId(
              that.createId("ProductCode"),
              "ProductCodeDialog"
            );

            TableFilterProduct.setModel(oModel);

            //Unit
            var oDataUnit = results[3].results;

            const uniqueArray = that.removeDuplicateObjects(oDataUnit);
            // uniqueArray.push(noSelcetObject);
            oModel.setProperty("/unitList", uniqueArray);

            ///getData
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
                    var productCodeList =
                      oModel.getProperty("/ProductCodeList");
                    var filteredProducts = productCodeList.find(
                      (product) =>
                        product.ProductCode === filterBatch.ProductCode
                    );
                    // defaultBatch.ProdnSup = filteredProducts.ProdnSup;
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

                    if (that._PassDB.MRPController === "R01") {
                      var getBatchObj = {
                        ProductCode: defaultBatch.Material,
                        Plant: defaultBatch.Plant,
                        Batch: defaultBatch.Batch,
                      };

                      var getDen = await that.findDensity(getBatchObj);
                      defaultBatch.Density = getDen;
                    } else if (that._PassDB.MRPController === "R02") {
                      var findSize = await that.findSize(
                        defaultBatch.Material,
                        defaultBatch.Plant,
                        defaultBatch.Batch,
                        defaultBatch.Location
                      );
                      defaultBatch.Size = findSize;
                    }

                    var foundObject = ComponentTemp.find(function (obj) {
                      return Object.keys(defaultBatch).every(function (key) {
                        return obj[key] === defaultBatch[key];
                      });
                    });
                    if (foundObject) {
                    } else {
                      ComponentTemp.push(defaultBatch);
                    }
                  }
                }
              }
            }
            console.log(ComponentTemp);
            var Order = that._POId,
              Material = that._PCId,
              filterTemp = ComponentTemp.filter(function (component) {
                return (
                  component.Order === Order && component.Material === Material
                );
              });
            var addTempToDataCopie = [...oDataDB].concat([...filterTemp]);
            console.log(addTempToDataCopie);

            oModel.setProperty("/PO", that._POId);
            oModel.setProperty("/GI", that._PassDB);
            oModel.setProperty("/ComponentList", addTempToDataCopie);

            if (sType === "Init") {
              if (selectMrp) {
                that._setBidingForm(getSelectedIcontab.getSelectedKey());
              }
            }
          })
          .catch(function (error) {
            MessageBox.error(error);
            console.error(error);
          });

        // getUnit
        //   .then(
        //     function (data) {
        //       var oDataCopie = [...data.results];
        //       console.log(oDataCopie);
        //       const uniqueArray = this.removeDuplicateObjects(oDataCopie);
        //       // uniqueArray.push(noSelcetObject);
        //       oModel.setProperty("/unitList", uniqueArray);
        //     }.bind(this)
        //   )
        //   .catch(function (oError) {
        //     MessageBox.error(oError);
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
              console.log(oError);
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
      FormatCostCenter: function (sVal) {
        var result = sVal.replace(/^0+/, "");
        return result;
      },
      onSelectionChange: function (oEvent) {
        var oTable = oEvent.getSource();
        var aSelectedItems = oTable.getSelectedItems();
        aSelectedItems.forEach(function (oSelectedItem) {
          var oContext = oSelectedItem.getBindingContext("GIBatch");
          var getApprove = oContext.getProperty("GI");
          if (getApprove == true) {
            oSelectedItem.setSelected(false);
          }
        });
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GIBatch");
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
          console.log(oCell);
          console.log(oCell.sPath);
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

      _onCancelBatchchange: function (sEvent) {
        var oModel = this.getView().getModel("GIBatch");
        oModel.refresh(true);
        this.oBatchDialog.close();
      },

      _onSaveBatchchange: function (event) {
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        this._checkValidate(batchForm, "Edit");
      },
      _FormElement: function (SForm, sIndex1, sIndex2, sIndex3) {
        var feildElement = SForm.getAggregation("formContainers")
          [sIndex1].getAggregation("formElements")
          [sIndex2].getAggregation("fields")[sIndex3];
        return feildElement;
      },

      _getNewStructure: function () {
        var oModel = this.getView().getModel("GIBatch");

        var getListItem = oModel.getProperty("/ComponentList");
        var UnitList = oModel.getProperty("/unitList");
        var setConvertUnit = UnitList.find(
          (obj) => obj.UoM !== this._PassDB.Unit
        );
        var setUnit;
        if (setConvertUnit) {
          setUnit = setConvertUnit.UoM;
        } else {
          setUnit = this._PassDB.Unit;
        }

        console.log(UnitList);
        var setPlanUnit = "";
        var setDL = "";
        if (this._detectScreenType() === "01") {
          setPlanUnit = "L";
          setDL = "D/L;";
        }
        var setParallelUoM, ConvertUnit;

        if (
          this._detectScreenType() === "02" ||
          this._detectScreenType() === "03"
        ) {
          if (this._PassDB.CWM === true) {
            setParallelUoM = "KG";
            ConvertUnit = "";
          } else {
            ConvertUnit = "KG";
            setParallelUoM = "";
          }
        } else {
          if (this._PassDB.CWM === true) {
            setParallelUoM = setUnit;
            ConvertUnit = "";
          } else {
            ConvertUnit = setUnit;
            setParallelUoM = "";
          }
        }

        var newBatch = {
          Actual: "0.000",
          BOM: this.haveReqQty,
          Batch: "",
          DeleteFlag: false,
          Density: "0.000",
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
          GI: false,
          GI_CANCEL: false,
          GainLoss: "0.000",
          ItemNo: this.generateRunningItemNo(getListItem),
          ItemText: "",
          Location: "",
          MRPController: this._PassDB.MRPController,
          Material: this._PCId,
          MeterAfter: 0,
          MeterBefore: 0,
          NetQty: "0.000",
          Order: this._POId,
          PartFull: "0.000",
          Plant: this._PlantId,
          PostingDate: "00000000",
          Qty: "0.000",
          OnHand: "0.000",
          Size: "0.000",
          Temperature: "0.00",
          TransType: "01",
          BaseUnit: this._PassDB.BaseUnit,
          Unit: this._PassDB.Unit,
          OrderType: this._ListPO.OrderType,
          ProdnSup: this._PassDB.ProdnSup,
          MatGrp: this._PassDB.MatGrp,
          ScreenType: this._detectScreenType(),
          ReqQty: this._PassDB.RequirementQty,
          WithdrawQty: "0.000",
          EmptyTank: false,
          DL: setDL,
          DipBefore: "0.000",
          DipAfter: "0.000",
          TempBefore: "0.000",
          TempAfter: "0.000",
          LastBatch: "",
          EstimateQty: "0.000",
          LossGainQty: "0.000",
          LossGainPercent: "0.000",
          ConvertQty: "0.000",
          ConvertUnit: ConvertUnit,
          VolumeObs: "0.000",
          ParallelQty: "0.000",
          ParallelUoM: setParallelUoM,
          CancelConfirm: false,
          SortString: this._PassDB.SortString,
          OrderItem: this._PassDB.OrderItem,
          SamplingQty: "0.000",
          SamplingUnit: "",
          LossQty: "0.000",
          LossUnit: "",
          QtyObsBefore: "0.000",
          QtyObsAfter: "0.000",
          temp: true,
        };

        return newBatch;
      },
      _onAddBatch: function (oEvent) {
        var newBatch = this._getNewStructure();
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
        // if (this._detectScreenType() === "03") {
        // }

        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.open();
          }.bind(this)
        );
      },
      _onAddMany: function (oEvent) {
        this.oBatchDialog.close();

        var oDialogModel = new JSONModel({
          listItem: [this._getNewStructure()],
          // InOut: false,
          // refItem: setRefItem,
        });

        this._addManyBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel, "dialog");
            // oDialog.setModel(oDialogModel);
            oDialog.open();
            var getDialogModel = oDialog.getModel("dialog");
            this._UpdateTable(
              getDialogModel.getProperty("/listItem").length - 1,
              this._getNewStructure()
            );
          }.bind(this)
        );
      },
      _UpdateTable: function (sIndex, sObj) {
        // console.log(this.oBatchDialog.getModel("dialog"));
        var batchList = Fragment.byId(
          this.createId("addManyBatchDialog"),
          "ListDialog"
        );

        var batchModel = batchList
          .getModel("dialog")
          .getContext("/listItem")
          .getObject();

        var getFormat = this._setFormatAddManyForm(
          sObj,
          "addNew"
          // batchScreen.getSelectedKey(),
          // sIndex
        );
        console.log(getFormat);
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
        console.log(batchForm);
        // batchForm.addFormContainer(getFormat);
        // var iIndex = sIndex;
        // batchList.getItems()[iIndex].addContent(batchForm);
      },
      _onAddNewBatch: function (oEvent) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );
        this._checkValidate(AddbatchForm, "New");
      },
      _detectScreenType: function () {
        var result = "";
        var getSelectKey = this.getView().byId("ScreenType").getSelectedKey();
        result = getSelectKey;

        return result;
      },
      _checkValidate: async function (sForm, sType) {
        var BatchModel = this.oBatchDialog.getModel();
        var BatchObj = BatchModel.getObject("/");
        BatchObj.MeterBefore = parseFloat(BatchObj.MeterBefore);
        BatchObj.MeterAfter = parseFloat(BatchObj.MeterAfter);
        BatchObj.Temperature = parseFloat(BatchObj.Temperature);
        BatchObj.Qty = parseFloat(BatchObj.Qty);

        var oModel = this.getView().getModel("GIBatch");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var checkValidate = [];

        var StroageLocation = this._FormElement(sForm, 0, 1, 0);
        var BatchNo = this._FormElement(sForm, 0, 2, 0);
        var meTerBefore, meTerAfter, Temperature, Qty;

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
          StroageLocation.setValueStateText("โปรดระบุ Sloc");
          checkValidate.push(false);
        }
        var detectScreen = this._detectScreenType();
        if (detectScreen == "01") {
          meTerBefore = this._FormElement(sForm, 1, 1, 0);
          meTerAfter = this._FormElement(sForm, 1, 2, 0);
          Temperature = this._FormElement(sForm, 0, 4, 0);
          if (isNaN(BatchObj.MeterBefore) || BatchObj.MeterBefore === 0) {
            meTerBefore.setValueState("Error");
            meTerBefore.setValueStateText("โปรดระบุ Before Used ");
          } else {
            if (detectDecimal == true) {
              meTerBefore.setValueState("Error");
              meTerBefore.setValueStateText("ห้ามใส่เลขทศนิยม");
              checkValidate.push(false);
            } else {
              if (BatchObj.MeterAfter <= BatchObj.MeterBefore) {
                meTerBefore.setValueState("Error");
                meTerBefore.setValueStateText(
                  "Before Used  ต้องน้อยกว่า After Used "
                );
                checkValidate.push(false);
              } else {
                meTerBefore.setValueState("None");
                checkValidate.push(true);
              }
            }
          }
          if (isNaN(BatchObj.MeterAfter) || BatchObj.MeterAfter === 0) {
            meTerAfter.setValueState("Error");
            meTerAfter.setValueStateText("โปรดระบุ After Used ");
          } else {
            var detectDecimal = !Number.isInteger(BatchObj.MeterAfter);
            if (detectDecimal == true) {
              meTerAfter.setValueState("Error");
              meTerAfter.setValueStateText("ห้ามใส่เลขทศนิยม");
              checkValidate.push(false);
            } else {
              if (BatchObj.MeterAfter <= BatchObj.MeterBefore) {
                meTerAfter.setValueState("Error");
                meTerAfter.setValueStateText(
                  "After Used  ต้องมากว่า Before Used "
                );
                checkValidate.push(false);
              } else {
                meTerAfter.setValueState("None");
                checkValidate.push(true);
              }
            }
          }

          if (isNaN(BatchObj.Temperature) || BatchObj.Temperature === 0) {
            Temperature.setValueState("Error");
            Temperature.setValueStateText("โปรดระบุ Temp Observe");
            checkValidate.push(false);
          } else {
            Temperature.setValueState("None");
            checkValidate.push(true);
          }
        } else if (detectScreen === "02" || detectScreen === "03") {
          if (detectScreen === "03") {
            meTerBefore = this._FormElement(sForm, 1, 0, 0);
            meTerAfter = this._FormElement(sForm, 1, 1, 0);
            Qty = this._FormElement(sForm, 0, 4, 0);
            var PartFull = this._FormElement(sForm, 2, 0, 0);
            if (isNaN(BatchObj.Qty) || BatchObj.Qty < 0) {
              // Qty.setEnabled(true);
              Qty.setValueState("Error");
              Qty.setValueStateText("โปรดระบุ Qty");
              checkValidate.push(false);
              // Qty.setEnabled(false);
            } else {
              Qty.setValueState("None");
              checkValidate.push(true);
            }

            if (
              parseFloat(BatchObj.PartFull) < 0 &&
              BatchObj.EmptyTank === false
            ) {
              PartFull.setEnabled(true);
              PartFull.setValueState("Error");
              PartFull.setValueStateText(
                "PartFull มีค่าติดลบ กรุณากดใช้หมดถัง"
              );
              checkValidate.push(false);
            } else {
              PartFull.setEnabled(false);
              checkValidate.push(true);
            }
          } else if (detectScreen === "02") {
            meTerBefore = this._FormElement(sForm, 0, 3, 0);
            meTerAfter = this._FormElement(sForm, 0, 4, 0);
          }

          if (isNaN(BatchObj.MeterBefore) || BatchObj.MeterBefore === 0) {
            meTerBefore.setValueState("Error");
            meTerBefore.setValueStateText("โปรดระบุ Before Used ");
          } else {
            if (
              detectScreen === "02" &&
              BatchObj.MeterBefore >= BatchObj.MeterAfter
            ) {
              meTerBefore.setValueState("Error");
              meTerBefore.setValueStateText(
                "Before Used ต้องน้อยกว่า  After Used"
              );
              checkValidate.push(false);
            } else if (
              detectScreen === "03" &&
              BatchObj.MeterBefore <= BatchObj.MeterAfter
            ) {
              meTerBefore.setValueState("Error");
              meTerBefore.setValueStateText(
                "Before Used ต้องมากกว่า  After Used"
              );
              checkValidate.push(false);
            } else {
              meTerBefore.setValueState("None");
              checkValidate.push(true);
            }
          }
          if (isNaN(BatchObj.MeterAfter) || BatchObj.MeterAfter === 0) {
            meTerAfter.setValueState("Error");
            meTerAfter.setValueStateText("โปรดระบุ After Used ");
          } else {
            if (
              detectScreen === "02" &&
              BatchObj.MeterAfter <= BatchObj.MeterBefore
            ) {
              meTerAfter.setValueState("Error");
              meTerAfter.setValueStateText(
                "After Used ต้องมากกว่า Before Used "
              );
              checkValidate.push(false);
            } else if (
              detectScreen === "03" &&
              BatchObj.MeterBefore <= BatchObj.MeterAfter
            ) {
              meTerAfter.setValueState("Error");
              meTerAfter.setValueStateText(
                "After Used ต้องน้อยกว่า Before Used "
              );
              checkValidate.push(false);
            } else {
              meTerAfter.setValueState("None");
              checkValidate.push(true);
            }
          }
        } else {
          Qty = this._FormElement(sForm, 0, 5, 0);

          if (isNaN(BatchObj.Qty) || BatchObj.Qty === 0) {
            // Qty.setEnabled(true);

            Qty.setValueState("Error");
            Qty.setValueStateText("โปรดระบุ Entry Qty");
            checkValidate.push(false);
            // Qty.setEnabled(false);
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
          console.log(BatchObj);
          var setUnitUom, setQtyUom;
          if (this._PassDB.CWM == true) {
            setUnitUom = BatchObj.ParallelUoM;
            setQtyUom = BatchObj.ParallelQty;
          } else {
            setUnitUom = BatchObj.ConvertUnit;
            setQtyUom = BatchObj.ConvertQty;
          }

          await this.calculateConvert(
            setUnitUom,
            BatchObj.Qty,
            BatchObj.Actual,
            setQtyUom,
            BatchObj.OnHand,
            BatchObj.EmptyTank,
            BatchObj.Unit,
            BatchObj.BaseUnit,
            BatchObj.Material,
            BatchObj.Plant,
            BatchObj.Batch,
            BatchObj.ScreenType
          );

          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            // var oModel = this.getView().getModel("GIBatch");
            BatchObj["EditState"] = true;
            console.log(BatchObj.Qty);
            console.log(oModel.getProperty(getPath).Qty);
            oModel.setProperty(getPath, BatchObj);
            this.oBatchDialog.setBusy(false);
            // oModel.refresh(true);
            // this.getView().byId("ScreenType").setSelectedKey(detectScreen);
            this.oBatchDialog.close();
            oModel.refresh(true);
          } else if (sType === "New") {
            if (BatchObj.Material === this._PassDB.ProductCode) {
              this.oBatchDialog.setBusy(false);

              ComponentList.push(BatchObj);
              ComponentTemp.push(BatchObj);

              this._UpdateTemp(ComponentTemp);
              this.oBatchDialog.close();

              oModel.refresh(true);
              this.getView().byId("ScreenType").setSelectedKey(detectScreen);
            } else {
              BatchObj.BOM = false;
              BatchObj.ReqQty = "0.000";
              BatchObj.OrderItem = "0000";
              // ComponentList.push(BatchObj);
              ComponentTemp.push(BatchObj);
              this._UpdateTemp(ComponentTemp);
              this.oBatchDialog.setBusy(false);
              this.oBatchDialog.close();

              oModel.refresh(true);

              this.navToBom(BatchObj);
            }
          }
        }
      },
      navToBom: function (sObj) {
        var oModel = this.getView().getModel("GIBatch");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var filteredProducts = productCodeList.find(
          (product) => product.ProductCode === sObj.Material
        );
        var newComponent = {
          OrderItem: "0000",
          ProductionOrder: this._POId,
          ProductCode: filteredProducts.ProductCode,
          ProductName: filteredProducts.ProductDesc,
          CWM: filteredProducts.CWM,
          RequirementQty: "0.000",
          WithdrawalQty: "0.000",
          BaseUnit: filteredProducts.Unit,
          Unit: filteredProducts.Unit,
          RequirementDate: this._PassDB.RequirementDate,
          Plant: filteredProducts.Plant,
          MRPController: filteredProducts.MRPController,
          ProdnSup: filteredProducts.ProdnSup,
          MatGrp: filteredProducts.MatGrp,
          GI: false,
          BatchFlag: filteredProducts.BatchFlag,
          temp: true,
        };

        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ObjModel", newComponent);

        this.oRouter.navTo("RouteGIBatch", {
          Plant: this._PlantId,
          PO: this._POId,
          PC: sObj.Material,
          WorkCenter: this._WC,
          Date: this._SchedDate,
        });
      },
      _UpdateTemp: function (sTenp) {
        var tempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel");

        jQuery.sap.storage(jQuery.sap.storage.Type.local).put("TempModel", {
          GI: sTenp,
          GR: tempModel.GR,
          GRUsed: tempModel.GRUsed,
          Flushing: tempModel.Flushing,
          TimeCon: tempModel.TimeCon,
        });
      },
      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },
      _onCancelPost: function (event) {
        this.oBatchDialog.close();
      },
      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },
      generateRunningItemNo: function (arr) {
        var highestItemNo = 0;
        arr.forEach(function (obj) {
          console.log(obj);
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
      onSelectMRP: function (oEvent) {
        var getMRP = oEvent.getParameters("key");
        this._setBidingForm(getMRP.selectedKey);
      },

      _setBidingForm: function (sMRP) {
        var oTable = this.getView().byId("tableGIBatch");
        oTable.removeAllColumns();
        var getColumns = this.createColumnTable("Column", sMRP);
        Object.entries(getColumns).forEach(([key, value]) => {
          oTable.addColumn(value);
        });
        var getRows = this.createColumnTable("Row", sMRP);
        oTable.bindAggregation("items", {
          path: "GIBatch>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: "DetailAndActive",
            detailPress: this._onItemPress.bind(this),
            cells: getRows,
            highlight: {
              parts: [
                {
                  path: "GIBatch>GI",
                },
                {
                  path: "GIBatch>GI_CANCEL",
                },
                {
                  path: "GIBatch>CancelConfirm",
                },
                {
                  path: "GIBatch>temp",
                },
              ],
              formatter: this.highlightFormatter.bind(this),
            },
          }),
        });

        var oBinding = oTable.getBinding("items");
        var oSorter = [new Sorter("temp", false), new Sorter("ItemNo", false)];
        console.log(this.haveReqQty);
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
        var result = GIForm.findFormName(MRPController);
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
            } else {
              setColumn = new Column({
                header: new Text({
                  text: val.label,
                }),
                demandPopin: true,
                popinDisplay: "Inline",
                minScreenWidth: "Desktop",
              });
            }

            var setUnit, setBaseUnit;
            setUnit = {
              path: "GIBatch>Unit",
            };
            setBaseUnit = {
              path: "GIBatch>BaseUnit",
            };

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
                      {
                        path: "GIBatch>MeterBefore",
                      },
                      {
                        path: "GIBatch>MeterAfter",
                      },
                      {
                        path: "GIBatch>DL",
                      },
                    ],
                    formatter: this.calculateObserve.bind(this),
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
                    path: "GIBatch>Qty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: {
                    path: "GIBatch>BaseUnit",
                  },
                });
              } else if (val.valueID === "RequirementQty") {
                setRow = new sap.m.ObjectNumber({
                  number: this.formatNumberWithCommas(
                    this._PassDB.RequirementQty
                  ),
                  unit: setUnit,
                });
              } else if (val.valueID === "WithdrawalQty") {
                setRow = new sap.m.ObjectNumber({
                  number: this.formatNumberWithCommas(
                    this._PassDB.WithdrawalQty
                  ),
                  unit: setUnit,
                });
              } else if (val.valueID === "NetQty") {
                var setUnitNetQty;
                if (this._PassDB.CWM === true) {
                  setUnitNetQty = "GIBatch>ParallelUoM";
                } else {
                  setUnitNetQty = "GIBatch>ConvertUnit";
                }
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>NetQty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: { path: setUnitNetQty },
                });
              } else if (val.valueID === "Actual") {
                var setUnitActual, setPathActual, getParallePath;
                if (
                  this._detectScreenType() === "02" ||
                  this._detectScreenType() === "03"
                ) {
                  if (this._PassDB.CWM === true) {
                    setUnitActual = "GIBatch>ParallelUoM";
                    getParallePath = "GIBatch>ParallelQty";
                  } else {
                    setUnitActual = "GIBatch>ConvertUnit";
                    getParallePath = "GIBatch>ConvertQty";
                  }
                } else {
                  setUnitActual = "GIBatch>Unit";
                }
                if (this._detectScreenType() === "03") {
                  setPathActual = getParallePath;
                } else {
                  setPathActual = "GIBatch>Actual";
                }
                console.log(setPathActual);
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: setPathActual,
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: { path: setUnitActual },
                });
              } else if (val.valueID === "PartFull") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>PartFull",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: "KG",
                });
              } else if (val.valueID === "GainLoss") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>GainLoss",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: "KG",
                });
              } else if (val.valueID === "ConvertQty") {
                var setConverQty, setConverUnit;
                if (
                  this._detectScreenType() === "02" ||
                  this._detectScreenType() === "03"
                ) {
                  setConverQty = "GIBatch>Qty";
                  setConverUnit = "GIBatch>Unit";
                }
                // else if (this._detectScreenType() === "03") {
                //   setConverQty = "GIBatch>Qty";
                //   setConverUnit = "GIBatch>Unit";
                // }
                else {
                  if (this._PassDB.CWM === true) {
                    setConverQty = "GIBatch>ParallelQty";
                    setConverUnit = "GIBatch>ParallelUoM";
                  } else {
                    setConverQty = "GIBatch>ConvertQty";
                    setConverUnit = "GIBatch>ConvertUnit";
                  }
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
                    path: "GIBatch>VolumeObs",
                    // parts: [
                    //   {
                    //     path: "GIBatch>Material",
                    //   },
                    //   {
                    //     path: "GIBatch>Plant",
                    //   },
                    //   {
                    //     path: "GIBatch>Batch",
                    //   },
                    //   {
                    //     path: "GIBatch>ReqQty",
                    //   },
                    //   {
                    //     path: "GIBatch>Temperature",
                    //   },
                    //   {
                    //     path: "GIBatch>Density",
                    //   },
                    // ],
                    // formatter: this.calculatePlanQtyObs.bind(this),
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: "L",
                });
              } else if (val.valueID === "Qty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>" + val.valueID,
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setBaseUnit,
                });
              } else if (val.valueID === "SamplingQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>SamplingQty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: { path: "GIBatch>Unit" },
                });
              } else if (val.valueID === "LossQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>LossQty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: { path: "GIBatch>Unit" },
                });
              } else {
                var setConvertUnit;
                if (sMRP === "03") {
                  setConvertUnit = "KG";
                } else {
                  setConvertUnit = setBaseUnit;
                }
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>" + val.valueID,
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  // unit: setConvertUnit,
                });
              }
            } else {
              if (val.valueID === "Density") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>Density",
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
                    path: "GIBatch>Size",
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
                    path: "GIBatch>" + val.valueID,
                  },
                });
              } else if (val.valueID === "Status") {
                setRow = new sap.m.ObjectStatus({
                  text: {
                    parts: [
                      {
                        path: "GIBatch>GI",
                      },
                      {
                        path: "GIBatch>GI_CANCEL",
                      },
                      {
                        path: "GIBatch>CancelConfirm",
                      },
                      {
                        path: "GIBatch>temp",
                      },
                      {
                        path: "GIBatch>EditState",
                      },
                    ],
                    formatter: this.statusFormatter.bind(this),
                  },
                  state: {
                    parts: [
                      {
                        path: "GIBatch>GI",
                      },
                      {
                        path: "GIBatch>GI_CANCEL",
                      },
                      {
                        path: "GIBatch>CancelConfirm",
                      },
                      {
                        path: "GIBatch>temp",
                      },
                    ],
                    formatter: this.highlightFormatter.bind(this),
                  },
                });
              } else if (val.valueID === "EmptyTank") {
                setRow = new sap.m.CheckBox({
                  selected: {
                    path: "GIBatch>" + val.valueID,
                  },
                  enabled: false,
                });
              } else if (val.valueID === "SamplingLoss") {
                setRow = new sap.m.ObjectStatus({
                  text: {
                    parts: [
                      {
                        path: "GIBatch>SamplingQty",
                      },
                      {
                        path: "GIBatch>SamplingUnit",
                      },
                      {
                        path: "GIBatch>LossQty",
                      },
                      {
                        path: "GIBatch>LossUnit",
                      },
                    ],
                    formatter: this.formatSamplingLoss.bind(this),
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
        column.push(
          new Column({
            header: new Text({
              text: "",
            }),
            demandPopin: true,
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
                { path: "GIBatch>GI" },
                { path: "GIBatch>GI_CANCEL" },
                { path: "GIBatch>CancelConfirm" },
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
      ChangeMatBtn: function (oEvent) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );

        var batchDialogModel = this.oBatchDialog.getModel();

        var getBtn = oEvent.getSource();
        console.log(getBtn);
        var Material;
        if (this._detectScreenType() === "03") {
          Material = this._FormElement(AddbatchForm, 0, 0, 0);
          // Unit = this._FormElement(AddbatchForm, 0, 5, 1);
        }
        var btnState = Material.getEnabled() ? false : true;
        if (btnState == true) {
          getBtn.setText("Defualt");
          Material.setEnabled(true);
        } else {
          batchDialogModel.setProperty("/Material", this._PCId);
          batchDialogModel.setProperty("/Unit", this._PassDB.Unit);
          batchDialogModel.setProperty("/BaseUnit", this._PassDB.BaseUnit);
          batchDialogModel.setProperty("/MatGrp", this._PassDB.MatGrp);
          batchDialogModel.setProperty(
            "/MRPController",
            this._PassDB.MRPController
          );
          // batchDialogModel.setProperty("/BatchFlag", this._PassDB.BatchFlag);
          batchDialogModel.setProperty("/Location", "");
          batchDialogModel.setProperty("/Batch", "");
          // Material.setValue(this._POId);
          getBtn.setText("Change");
          Material.setEnabled(false);
        }

        // console.log(Material);
        // console.log(Unit);
        //  var Unit = this._FormElement(AddbatchForm, 0, 0);
        // console.log(oEvent);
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
          // if (sGI == true && GI_CANCEL == false && CancelConfirm == false) {
          //   return sap.ui.core.MessageType.Success;
          // } else if (
          //   sGI == true &&
          //   GI_CANCEL == true &&
          //   CancelConfirm == false
          // ) {
          //   return sap.ui.core.MessageType.Warning;
          // } else if (
          //   sGI == false &&
          //   GI_CANCEL == false &&
          //   CancelConfirm == false
          // ) {
          //   return sap.ui.core.MessageType.Warning;
          // } else if (
          //   sGI == true &&
          //   GI_CANCEL == true &&
          //   CancelConfirm == true
          // ) {
          //   return sap.ui.core.MessageType.Warning;
          // }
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
            // if (sGI == true && GI_CANCEL == false && CancelConfirm == false) {
            //   return "Approved";
            // } else if (
            //   sGI == true &&
            //   GI_CANCEL == true &&
            //   CancelConfirm == false
            // ) {
            //   return "Pending Cancel";
            // } else if (
            //   sGI == false &&
            //   GI_CANCEL == false &&
            //   CancelConfirm == false
            // ) {
            //   return "Pending";
            // } else if (
            //   sGI == false &&
            //   GI_CANCEL == true &&
            //   CancelConfirm == true
            // ) {
            //   return "Cancel";
            // }
          }
        }
      },
      formatSamplingLoss: function (
        sSampling,
        sSamplintUnit,
        sLossQty,
        sLossUnit
      ) {
        if (parseFloat(sSampling) > 0) {
          return "Sampling Qty";
        } else if (parseFloat(sLossQty) > 0) {
          return "Loss Qty";
        }
      },
      formatSamplingLossQty: function (
        sSampling,
        sSamplintUnit,
        sLossQty,
        sLossUnit
      ) {
        if (parseFloat(sSampling) > 0) {
          return sSampling;
        } else if (parseFloat(sLossQty) > 0) {
          return sLossQty;
        }
      },
      formatSamplingSelect: function (sSampling, sLossQty) {
        var result;
        // var parentForm = oEvent.getSource().getParent().getParent().getParent();
        var setEnabledField;
        if (parseFloat(sSampling) > 0) {
          result = "SamplingQty";
          // setEnabledField = this._FormElement(parentForm, 0, 8, 0);
        } else if (parseFloat(sLossQty) > 0) {
          result = "LossQty";
          // setEnabledField = this._FormElement(parentForm, 0, 9, 0);
        } else {
          result = "SamplingQty";
          // setEnabledField = this._FormElement(parentForm, 0, 8, 0);
        }
        // setEnabledField.setEnabled(true);
        return result;
      },

      calculateNetQty: function (Qty, Size) {
        var result = parseFloat(Size) * parseFloat(Qty);
        if (isNaN(result)) {
          result = "0.000";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/NetQty", result);
        }
        return result;
      },
      calculateActual: function (Before, After, sScreenType) {
        // .toFixed(2)
        var result;
        if (sScreenType == "02") {
          result = parseFloat(After) - parseFloat(Before);
        } else if (sScreenType == "03") {
          result = parseFloat(Before) - parseFloat(After);
        }
        if (isNaN(result)) {
          result = 0;
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          if (sScreenType == "02") {
            // batchDialogModel.setProperty("/Actual", result.toFixed(2));
            // batchDialogModel.setProperty("/Qty", result.toFixed(2));
            if (this._PassDB.CWM === true) {
              // batchDialogModel.setProperty("/Qty", result.toFixed(2));
              batchDialogModel.setProperty("/Actual", result.toFixed(2));
              batchDialogModel.setProperty("/ParallelQty", result.toFixed(2));
            } else {
              // batchDialogModel.setProperty("/Qty", result.toFixed(2));
              batchDialogModel.setProperty("/Actual", result.toFixed(2));
              batchDialogModel.setProperty("/ConvertQty", result.toFixed(2));
            }
          } else if (sScreenType == "03") {
            if (this._PassDB.CWM === true) {
              // batchDialogModel.setProperty("/Qty", result.toFixed(2));
              batchDialogModel.setProperty("/Actual", result.toFixed(2));
              batchDialogModel.setProperty("/ParallelQty", result.toFixed(2));
            } else {
              // batchDialogModel.setProperty("/Qty", result.toFixed(2));
              batchDialogModel.setProperty("/Actual", result.toFixed(2));
              batchDialogModel.setProperty("/ConvertQty", result.toFixed(2));
            }
            // batchDialogModel.setProperty("/Qty", result.toFixed(2));
          }
          // if (sScreenType == "03") {
          //   batchDialogModel.setProperty("/Qty", result.toFixed(2));
          // }
          // batchDialogModel.setProperty("/Qty", result.toFixed(2));
        }
        // this.formatNumberWithCommas(result)
        return result;
      },

      calculatePartFull: function (
        Qty,
        Size,
        Before,
        After,
        sScreenType,
        sEmty,
        sGainLoss
      ) {
        var ActualUsed = this.calculateActual(Before, After, sScreenType);

        var NetQty = this.calculateNetQty(Qty, Size);
        var result = parseFloat(NetQty) - parseFloat(ActualUsed);
        // result = this.formatNumberWithCommas(result);
        if (isNaN(result)) {
          result = 0;
        }
        if (sEmty == true) {
          result = "0.000";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/PartFull", result);

          // if (parseFloat(result) < 0) {
          //   // batchDialogModel.setProperty("/PartFull", 0);
          //   // batchDialogModel.setProperty("/EmptyTank", true);
          // } else {
          //   // if (parseFloat(sGainLoss) === 0) {
          //   //   batchDialogModel.setProperty("/EmptyTank", false);
          //   // }

          // }
        }

        return result;
      },
      calculateLG: function (Qty, Size, Before, After, sScreenType, sEmty) {
        var ActualUsed = this.calculateActual(Before, After, sScreenType);
        // parseFloat(this._PassDB.RequirementQty)
        var NetQty = this.calculateNetQty(Qty, Size);
        var result = parseFloat(ActualUsed) - parseFloat(NetQty);
        // result = this.formatNumberWithCommas(result);
        if (isNaN(result)) {
          result = 0;
        }
        if (sEmty == false) {
          result = "0.000";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          console.log(result);
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/GainLoss", result);
        }
        return oFloatFormatter.format(result);
      },
      calculateObserve: function (Before, After, DL) {
        var result = parseFloat(After) - parseFloat(Before);
        if (DL === "D/L") {
          result = result * 10;
        }
        if (isNaN(result)) {
          result = 0;
        }
        //check after > before
        // this.formatNumberWithCommas(result)
        return result;
      },
      calculateQtyL30: async function (
        sMeterAfter,
        sMeterBefore,
        sTemperature,
        sMaterial,
        sPlant,
        sBatch,
        sDensity,
        sDL
      ) {
        var VolumeObs = parseFloat(sMeterAfter) - parseFloat(sMeterBefore);
        var encodedVolumeObs = encodeURIComponent(VolumeObs + "m");
        var encodedTemperature = encodeURIComponent(
          parseFloat(sTemperature) + "m"
        );
        //L30 , Kg
        var encodedDensity = encodeURIComponent(parseFloat(sDensity) + "m");
        var getQtyL30 = new Promise((resolve, reject) => {
          var setPath =
            "/GetLiters30Set(Material='" +
            sMaterial +
            "',Plant='" +
            sPlant +
            "',Batch='" +
            sBatch +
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
              console.log(oData);
              resolve(oData.QtyL30);
            },
            error: (oError) => {
              resolve(0);
            },
          });
        });
        var L30 = await getQtyL30;
        if (sDL === "D/L") {
          L30 = parseFloat(L30) * 10;
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();

          batchDialogModel.setProperty("/Qty", L30);
        }
        return L30;
      },
      calculateConvert: async function (
        sUnitOut,
        sQty,
        sActual,
        sParallelQty,
        sOnHand,
        sTank,
        sUnit,
        sUnitBase,
        sMat,
        sPlant,
        sBatch,
        sScreenType
      ) {
        var setQty, setUnitIn, setUnitOut;
        if (sScreenType === "03") {
          // setUnitIn = "KG";
          // setUnitOut = sUnitOut;
          if (sTank === true) {
            setQty = sOnHand;

            setUnitIn = sUnitBase;
            setUnitOut = sUnitBase;
          } else if (sTank === false) {
            setQty = sActual;
            setUnitIn = "KG";
            setUnitOut = sUnitBase;
          }
        } else if (sScreenType === "04") {
          setUnitIn = sUnit;
          setQty = sQty;
          setUnitOut = sUnitOut;
        } else if (sScreenType === "02") {
          setUnitIn = "KG";
          setQty = sParallelQty;
          setUnitOut = sUnit;
        } else if (sScreenType === "01") {
          setUnitIn = sUnit;
          setQty = sQty;
          setUnitOut = sUnitOut;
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
        console.log(conVertUnit);
        if (conVertUnit) {
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            if (this._PassDB.CWM === true) {
              if (sScreenType === "03" || sScreenType === "02") {
                batchDialogModel.setProperty("/Qty", conVertUnit);
                batchDialogModel.setProperty("/ParallelUoM", sUnitOut);
              } else {
                batchDialogModel.setProperty("/ParallelQty", conVertUnit);
                batchDialogModel.setProperty("/ParallelUoM", sUnitOut);
              }
            } else {
              if (sScreenType === "03" || sScreenType === "02") {
                batchDialogModel.setProperty("/Qty", conVertUnit);
                batchDialogModel.setProperty("/ConvertUnit", sUnitOut);
              } else {
                batchDialogModel.setProperty("/ConvertQty", conVertUnit);
                batchDialogModel.setProperty("/ConvertUnit", sUnitOut);
              }
            }
          }
          return conVertUnit;
        }

        // Den ให้ละ ใช้แค่เคส LOB<>L30 แต่ถ้าไม่ได้ส่งเข้ามาจะไปหาจาก batch มาให้

        // batchDialogModel.setProperty("/Qty", setQty);
      },
      calculatePlanQtyObs: async function (sMat, sPlant, sBatch, sQty, sTemp) {
        // console.log(sQty);
        // console.log(sTemp);
        // console.log(sDen);
        //"CAR,LOB"
        var conVertUnit = await this.convertUom(
          sMat,
          sPlant,
          sBatch,
          "L30",
          "LOB",
          parseFloat(sQty),
          parseFloat(sTemp)
        );
        console.log(conVertUnit);
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/VolumeObs", conVertUnit);
          // batchDialogModel.setProperty("/PlanUoMObserve", "L");
        }
        // conVertUnit
        //   .then(
        //     function (oResult) {
        //       result = oResult;
        //     }.bind(this)
        //   )
        //   .catch(function (oError) {
        //     result = 0;
        //   });
        return conVertUnit;
      },
      findDensity: async function (oBatchObj) {
        // console.log(oBatchObj);
        var getDensity = new Promise((resolve, reject) => {
          var setPath =
            "/GetDensitySet(Material='" +
            oBatchObj.Material +
            "',Plant='" +
            oBatchObj.Plant +
            "',Batch='" +
            oBatchObj.Batch +
            "')";
          console.log(setPath);
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              console.log(oData);
              resolve(oData.Density);
            },
            error: (oError) => {
              reject(0);
            },
          });
        });
        var Density = await getDensity;
        return Density;
      },
      findSize: async function (Material) {
        //convertUom
        try {
          const Size = await new Promise((resolve, reject) => {
            var setPath = "/GetSizeSet(Material='" + Material + "')";
            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData);
                resolve(oData.Size);
              },
              error: (oError) => {
                console.log(oError);
                reject(0);
              },
            });
          });
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            batchDialogModel.setProperty("/Size", Size);
          }
          // this.formatNumberWithCommas(Size)
          return Size;
        } catch (error) {
          return 0;
        }
      },

      _setUnitUom: function (sScreenType, sUnitOut, sUnit) {
        var result;
        if (sScreenType === "03") {
          result = "DR";
        } else if (sScreenType === "02") {
          result = sUnit;
        } else {
          result = sUnitOut;
        }
        console.log(result);
        return result;
      },
      _setFormatForm: function (oContext, sType) {
        var MRPController;
        var getSelectedIcontab = this.getView().byId("ScreenType");
        MRPController = getSelectedIcontab.getSelectedKey();

        var result = GIForm.findFormName(MRPController);
        var fElements = [];
        var element;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([keyForm, valueForm]) => {
            element = this._detectBidingID(valueForm, oContext);
            FormEML.push(element);
            fElements.push({
              header: valueForm.headerText,
              element: element,
            });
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
      formatPath: function (sType, sPath) {
        var path;
        if (sType === "addNew") {
          path = "dialog>" + sPath;
        } else {
          path = "/" + sPath;
        }
        return path;
      },
      _setFormatAddManyForm: function (oContext, sType) {
        var MRPController;
        var getSelectedIcontab = this.getView().byId("ScreenType");
        MRPController = getSelectedIcontab.getSelectedKey();

        var result = GIForm.findFormName(MRPController);
        var fElements = [];
        var element;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([keyForm, valueForm]) => {
            element = this._detectBidingAddMany(valueForm, oContext, sType, 0);
            FormEML.push(element);
            fElements.push({
              header: valueForm.headerText,
              element: element,
            });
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
        // var fContainer = new FormContainer({
        //   formElements: [FormEML],
        // });
        return transformedArray;
      },
      formatNumberWithCommas: function (sValue) {
        // Format the number with commas
        var formattedNumber = parseFloat(sValue).toLocaleString(undefined, {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3,
        });
        // console.log(formattedNumber);
        return formattedNumber;
      },

      _detectBidingID: function (oValForm, oContext) {
        var getScreenType = this.getView().byId("ScreenType").getSelectedKey();

        var result, oInputHelp;
        var getGI = oContext.GI;
        var setEnable = true;
        if (getGI !== true) {
          setEnable = true;
        }
        var setUnit, setBaseUnit;

        if (getScreenType === "03") {
          setUnit = "KG";
        } else {
          setUnit = {
            path: "/Unit",
          };
        }

        if (getScreenType === "03" || getScreenType === "01") {
          setBaseUnit = {
            path: "/BaseUnit",
          };
        } else {
          setBaseUnit = {
            path: "/Unit",
          };
        }
        var setQtyEnable;
        if (getScreenType === "03") {
          setQtyEnable = false;
        } else {
          setQtyEnable = true;
        }

        var setUnitUom, setQtyUom;
        if (this._PassDB.CWM == true) {
          setUnitUom = "/ParallelUoM";
          setQtyUom = "/ParallelQty";
        } else {
          setUnitUom = "/ConvertUnit";
          setQtyUom = "/ConvertQty";
        }

        switch (oValForm.valueID) {
          case "Material":
            oInputHelp = new Input({
              enabled: false,
              showValueHelp: true,
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: {
                path: "GIBatch>/ProductCodeList",
                template: new sap.ui.core.Item({
                  text: "{GIBatch>ProductCode}",
                }),
              },
              valueHelpRequest: this.onValueHelpProductCode.bind(this),
              value: {
                path: "/Material",
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggestionItemSelected: this.onChangeMaterial.bind(this),
              liveChange: this.onChangeMaterial.bind(this),
            });
            var setFeildMat = [];

            var changeBtn = new sap.m.Button({
              layoutData: new GridData({
                span: "XL1 L2 M2 S3",
              }),
              press: this.ChangeMatBtn.bind(this),
              text: "Change",
            });
            if (this._detectScreenType() === "03") {
              oInputHelp.setLayoutData(
                new GridData({
                  span: "XL1 L2 M3 S8",
                })
              );
              setFeildMat.push(oInputHelp);
              setFeildMat.push(changeBtn);
            } else {
              setFeildMat.push(oInputHelp);
              // setFeildMat.push(changeBtn);
            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: setFeildMat,
            });
            break;
          case "Location":
            oInputHelp = new Input({
              enabled: setEnable,
              showValueHelp: true,
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: {
                path: "GIBatch>/StorageList",
                template: new sap.ui.core.Item({
                  text: "{GIBatch>StorageLocation}",
                }),
              },
              suggest: this._setSuggest.bind(this),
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
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: {
                path: "GIBatch>/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{GIBatch>Batch}",
                }),
              },
              valueHelpRequest: this.onValueHelpBatchNo.bind(this),
              value: {
                path: "/Batch",
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggest: this._setSuggest.bind(this),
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
                  path: "/Qty",
                },
                liveChange: this.onChange.bind(this),
                valueLiveUpdate: true,
                type: "Number",
                enabled: setQtyEnable,
                description: setBaseUnit,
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
          case "OnHand":
            var setFeild = [];
            setFeild = [
              new Input({
                value: {
                  path: "/OnHand",
                },
                // liveChange: this.onChange.bind(this),
                valueLiveUpdate: true,
                type: "Number",
                enabled: setQtyEnable,
                description: {
                  path: "/Unit",
                },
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
                  value: this.formatNumberWithCommas(
                    this._PassDB.WithdrawalQty
                  ),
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
                  value: this.formatNumberWithCommas(
                    this._PassDB.RequirementQty
                  ),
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
                  valueLiveUpdate: true,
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
                  valueLiveUpdate: true,
                  // description: setUnit,
                  // fieldWidth: "60%",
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
                  },
                  editable: true,
                  // valueLiveUpdate: true,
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
                      {
                        path: "/Material",
                      },
                    ],
                    formatter: this.findSize.bind(this),
                  },
                  valueLiveUpdate: true,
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
                    parts: [
                      {
                        path: "/OnHand",
                      },
                      {
                        path: "/Size",
                      },
                    ],
                    formatter: this.calculateNetQty.bind(this),
                  },
                  valueLiveUpdate: true,
                  enabled: false,
                  editable: true,
                  description: setUnit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;

          case "Actual":
            var setUnitActual;
            if (getScreenType === "02") {
              setUnitActual = {
                path: setUnitUom,
              };
            } else if (getScreenType === "03") {
              setUnitActual = "KG";
            } else {
              setUnitActual = {
                path: "/Unit",
              };
            }
            console.log(setUnitActual);
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      {
                        path: "/MeterBefore",
                      },
                      {
                        path: "/MeterAfter",
                      },
                      {
                        path: "/ScreenType",
                      },
                    ],
                    formatter: this.calculateActual.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  editable: true,
                  description: setUnitActual,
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
                      {
                        path: "/OnHand",
                      },
                      {
                        path: "/Size",
                      },
                      {
                        path: "/MeterBefore",
                      },
                      {
                        path: "/MeterAfter",
                      },
                      {
                        path: "/ScreenType",
                      },
                      {
                        path: "/EmptyTank",
                      },
                      {
                        path: "/GainLoss",
                      },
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
                      {
                        path: "/OnHand",
                      },
                      {
                        path: "/Size",
                      },
                      {
                        path: "/MeterBefore",
                      },
                      {
                        path: "/MeterAfter",
                      },
                      {
                        path: "/ScreenType",
                      },
                      {
                        path: "/EmptyTank",
                      },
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
                    parts: [
                      {
                        path: "/MeterBefore",
                      },
                      {
                        path: "/MeterAfter",
                      },
                      {
                        path: "/DL",
                      },
                    ],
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
                      { path: "/MeterAfter" },
                      { path: "/MeterBefore" },
                      { path: "/Temperature" },
                      { path: "/Material" },
                      { path: "/Plant" },
                      { path: "/Batch" },
                      { path: "/Density" },
                      { path: "/DL" },
                    ],
                    // path: "/Qty",
                    // calculateQtyL30: async function (sMeterAfter,sMeterBefore,sTemperature,sMaterial,sPlant,sBatch,sDensity)
                    formatter: this.calculateQtyL30.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  editable: true,
                  description: setBaseUnit,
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
                    // path: "/PlanQtyObserve",
                    parts: [
                      {
                        path: "/Material",
                      },
                      {
                        path: "/Plant",
                      },
                      {
                        path: "/Batch",
                      },
                      {
                        path: "/ReqQty",
                      },
                      {
                        path: "/Temperature",
                      },
                    ],
                    formatter: this.calculatePlanQtyObs.bind(this),
                  },
                  enabled: false,
                  description: "L",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "DL":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.Select({
                  selectedKey: {
                    path: "/DL",
                  },
                  change: this.onSelect.bind(this),
                  items: [
                    new sap.ui.core.Item({ key: "D/L", text: "D/L" }),
                    new sap.ui.core.Item({ key: "L", text: "L" }),
                  ],
                  enabled: true,
                }),
              ],
            });
            break;
          case "EmptyTank":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.CheckBox({
                  selected: {
                    path: "/EmptyTank",
                  },
                  enabled: true,
                }),
              ],
            });
            break;
          case "ConvertQty":
            var setFieldConvert = [];

            var convertInput = new Input({
              value: {
                parts: [
                  {
                    path: setUnitUom,
                  },
                  {
                    path: "/Qty",
                  },
                  {
                    path: "/Actual",
                  },
                  {
                    path: setQtyUom,
                  },
                  {
                    path: "/OnHand",
                  },
                  {
                    path: "/EmptyTank",
                  },
                  {
                    path: "/Unit",
                  },
                  {
                    path: "/BaseUnit",
                  },
                  {
                    path: "/Material",
                  },
                  {
                    path: "/Plant",
                  },
                  {
                    path: "/Batch",
                  },
                  {
                    path: "/ScreenType",
                  },
                ],
                formatter: this.calculateConvert.bind(this),
              },
              enabled: false,
            });

            var convertSelect = new sap.m.Select({
              layoutData: new GridData({
                span: "XL1 L2 M2 S4",
              }),
              selectedKey: {
                parts: [
                  { path: "/ScreenType" },
                  { path: setUnitUom },
                  { path: "/Unit" },
                ],
                formatter: this._setUnitUom.bind(this),
              },
              change: this.onSelectUom.bind(this),
              items: {
                path: "GIBatch>/unitList",
                template: new sap.ui.core.Item({
                  key: "{GIBatch>UoM}",
                  text: "{GIBatch>UoM}",
                }),
              },
              enabled: setQtyEnable,
            });

            if (this._detectScreenType() === "03") {
              convertInput.bindProperty("description", {
                path: "/BaseUnit",
              });
              // convertInput.setDescription("DR");
              convertInput.setFieldWidth("60%");
              setFieldConvert.push(convertInput);
            } else {
              convertInput.setLayoutData(
                new GridData({
                  span: "XL1 L2 M2 S4",
                })
              );
              setFieldConvert.push(convertInput);

              setFieldConvert.push(convertSelect);
            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: setFieldConvert,
            });
            break;
          case "SamplingLoss":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.Select({
                  selectedKey: {
                    parts: [{ path: "/SamplingQty" }, { path: "/LossQty" }],
                    formatter: this.formatSamplingSelect.bind(this),
                  },
                  change: this.samplingSelect.bind(this),
                  items: [
                    new sap.ui.core.Item({
                      key: "SamplingQty",
                      text: "Sampling Qty",
                    }),
                    // new sap.ui.core.Item({ key: "LossQty", text: "Loss Qty" }),
                  ],
                  enabled: true,
                }),
              ],
            });
            break;
          case "SamplingQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: {
                    parts: [{ path: "/SamplingQty" }, { path: "/LossQty" }],
                    formatter: this.enabledSampling.bind(this),
                  },
                  value: {
                    path: "/SamplingQty",
                  },
                  liveChange: this.onChangeSampling.bind(this),
                  valueLiveUpdate: true,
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
          case "LossQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/LossQty",
                  },
                  enabled: {
                    parts: [{ path: "/SamplingQty" }, { path: "/LossQty" }],
                    formatter: this.enabledLossQty.bind(this),
                  },
                  liveChange: this.onChangeSampling.bind(this),
                  valueLiveUpdate: true,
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
        }

        return result;
      },
      _detectBidingAddMany: function (oValForm, oContext, sType, sIndex) {
        var result, oInputHelp;
        var getGI = oContext.GI;
        var setEnable = true;
        if (getGI !== true) {
          setEnable = true;
        }
        var setUnit = "KG",
          setBaseUnit = {
            path: this.formatPath(sType, "BaseUnit"),
          };

        var setQtyEnable = false;

        var setUnitUom, setQtyUom;
        if (this._PassDB.CWM == true) {
          setUnitUom = this.formatPath(sType, "ParallelUoM");
          setQtyUom = this.formatPath(sType, "ParallelQty");
        } else {
          setUnitUom = this.formatPath(sType, "ConvertUnit");
          setQtyUom = this.formatPath(sType, "ConvertQty");
        }

        switch (oValForm.valueID) {
          case "Material":
            oInputHelp = new Input({
              enabled: false,
              showValueHelp: true,
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: {
                path: "GIBatch>/ProductCodeList",
                template: new sap.ui.core.Item({
                  text: "{GIBatch>ProductCode}",
                }),
              },
              valueHelpRequest: this.onValueHelpProductCode.bind(this),
              value: {
                path: this.formatPath(sType, "Material"),
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggestionItemSelected: this.onChangeMaterial.bind(this),
              liveChange: this.onChangeMaterial.bind(this),
            });
            var setFeildMat = [];

            var changeBtn = new sap.m.Button({
              layoutData: new GridData({
                span: "XL1 L2 M2 S3",
              }),
              press: this.ChangeMatBtn.bind(this),
              text: "Change",
            });
            if (this._detectScreenType() === "03") {
              oInputHelp.setLayoutData(
                new GridData({
                  span: "XL1 L2 M3 S8",
                })
              );
              setFeildMat.push(oInputHelp);
              setFeildMat.push(changeBtn);
            } else {
              setFeildMat.push(oInputHelp);
              // setFeildMat.push(changeBtn);
            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: setFeildMat,
            });
            break;
          case "Location":
            oInputHelp = new Input({
              enabled: setEnable,
              showValueHelp: true,
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: {
                path: "GIBatch>/StorageList",
                template: new sap.ui.core.Item({
                  text: "{GIBatch>StorageLocation}",
                }),
              },
              suggest: this._setSuggest.bind(this),
              valueHelpRequest: this.onValueHelpStorage.bind(this),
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
              enabled: this._PassDB.BatchFlag,
              showValueHelp: true,
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: {
                path: "GIBatch>/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{GIBatch>Batch}",
                }),
              },
              valueHelpRequest: this.onValueHelpBatchNo.bind(this),
              value: {
                path: this.formatPath(sType, "Batch"),
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggest: this._setSuggest.bind(this),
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
                  path: this.formatPath(sType, "Qty"),
                },
                liveChange: this.onChange.bind(this),
                valueLiveUpdate: true,
                type: "Number",
                enabled: setQtyEnable,
                description: setBaseUnit,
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
          case "OnHand":
            var setFeild = [];
            setFeild = [
              new Input({
                value: {
                  path: this.formatPath(sType, "OnHand"),
                },
                // liveChange: this.onChange.bind(this),
                valueLiveUpdate: true,
                type: "Number",
                enabled: setQtyEnable,
                description: {
                  path: this.formatPath(sType, "Unit"),
                },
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

          case "ItemText":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: setEnable,
                  value: {
                    path: this.formatPath(sType, "ItemText"),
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
                    path: this.formatPath(sType, "MeterBefore"),
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  valueLiveUpdate: true,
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
                    path: this.formatPath(sType, "MeterAfter"),
                    formatter: function (sValue) {
                      return parseFloat(sValue);
                    },
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  editable: true,
                  valueLiveUpdate: true,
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
                      {
                        path: this.formatPath(sType, "Material"),
                      },
                    ],
                    formatter: this.findSize.bind(this),
                  },
                  valueLiveUpdate: true,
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
                    parts: [
                      {
                        path: this.formatPath(sType, "OnHand"),
                      },
                      {
                        path: this.formatPath(sType, "Size"),
                      },
                    ],
                    formatter: this.calculateNetQty.bind(this),
                  },
                  valueLiveUpdate: true,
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
                    parts: [
                      {
                        path: this.formatPath(sType, "MeterBefore"),
                      },
                      {
                        path: this.formatPath(sType, "MeterAfter"),
                      },
                      {
                        path: this.formatPath(sType, "ScreenType"),
                      },
                    ],
                    formatter: this.calculateActual.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  editable: true,
                  description: "KG",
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
                      {
                        path: this.formatPath(sType, "OnHand"),
                      },
                      {
                        path: this.formatPath(sType, "Size"),
                      },
                      {
                        path: this.formatPath(sType, "MeterBefore"),
                      },
                      {
                        path: this.formatPath(sType, "MeterAfter"),
                      },
                      {
                        path: this.formatPath(sType, "ScreenType"),
                      },
                      {
                        path: this.formatPath(sType, "EmptyTank"),
                      },
                      {
                        path: this.formatPath(sType, "GainLoss"),
                      },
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
                      {
                        path: this.formatPath(sType, "OnHand"),
                      },
                      {
                        path: this.formatPath(sType, "Size"),
                      },
                      {
                        path: this.formatPath(sType, "MeterBefore"),
                      },
                      {
                        path: this.formatPath(sType, "MeterAfter"),
                      },
                      {
                        path: this.formatPath(sType, "ScreenType"),
                      },
                      {
                        path: this.formatPath(sType, "EmptyTank"),
                      },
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

          case "EmptyTank":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.CheckBox({
                  selected: {
                    path: this.formatPath(sType, "EmptyTank"),
                  },
                  enabled: true,
                }),
              ],
            });
            break;
          case "ConvertQty":
            var setFieldConvert = [];

            var convertInput = new Input({
              value: {
                parts: [
                  {
                    path: setUnitUom,
                  },
                  {
                    path: this.formatPath(sType, "Qty"),
                  },
                  {
                    path: this.formatPath(sType, "Actual"),
                  },
                  {
                    path: setQtyUom,
                  },
                  {
                    path: this.formatPath(sType, "OnHand"),
                  },
                  {
                    path: this.formatPath(sType, "EmptyTank"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "BaseUnit"),
                  },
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
                    path: this.formatPath(sType, "ScreenType"),
                  },
                ],
                formatter: this.calculateConvert.bind(this),
              },
              enabled: false,
            });

            var convertSelect = new sap.m.Select({
              layoutData: new GridData({
                span: "XL1 L2 M2 S4",
              }),
              selectedKey: {
                parts: [
                  { path: "/ScreenType" },
                  { path: setUnitUom },
                  { path: "/Unit" },
                ],
                formatter: this._setUnitUom.bind(this),
              },
              change: this.onSelectUom.bind(this),
              items: {
                path: "GIBatch>/unitList",
                template: new sap.ui.core.Item({
                  key: "{GIBatch>UoM}",
                  text: "{GIBatch>UoM}",
                }),
              },
              enabled: setQtyEnable,
            });

            if (this._detectScreenType() === "03") {
              convertInput.bindProperty("description", {
                path: "/BaseUnit",
              });
              // convertInput.setDescription("DR");
              convertInput.setFieldWidth("60%");
              setFieldConvert.push(convertInput);
            } else {
              convertInput.setLayoutData(
                new GridData({
                  span: "XL1 L2 M2 S4",
                })
              );
              setFieldConvert.push(convertInput);

              setFieldConvert.push(convertSelect);
            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: setFieldConvert,
            });
            break;
        }

        return result;
      },
      enabledSampling: function (sSamplingQty, sLossQty) {
        if (parseFloat(sSamplingQty) > 0) {
          return true;
        } else if (parseFloat(sLossQty) > 0) {
          return false;
        } else {
          return true;
        }
      },
      enabledLossQty: function (sSamplingQty, sLossQty) {
        if (parseFloat(sSamplingQty) > 0) {
          return false;
        } else if (parseFloat(sLossQty) > 0) {
          return true;
        } else {
          return false;
        }
      },
      onChange: async function (oEvent) {
        //after > before
        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var batchDialogModel = this.oBatchDialog.getModel();
        var BeforeModel = batchDialogModel.getProperty("/MeterBefore");
        var AfterModel = batchDialogModel.getProperty("/MeterAfter");
        var sNewValue = parseFloat(oEvent.getParameter("value"));
        var getScreenType = this._detectScreenType();
        var detectDecimal = !Number.isInteger(sNewValue);
        if (getScreenType === "01") {
          if (getLabelText.includes("Before")) {
            this._BeforeControl = oEvent.getSource();
            if (detectDecimal == true) {
              batchDialogModel.setProperty("/MeterBefore", sNewValue);
              inputControl.setValueStateText("ห้ามใส่เลขทศนิยม");
              inputControl.setValueState("Error");
            } else {
              if (parseFloat(AfterModel) > sNewValue) {
                batchDialogModel.setProperty("/MeterBefore", sNewValue);
                inputControl.setValueState("None");
                if (this._AfterControl) {
                  this._AfterControl.setValueState("None");
                }
              } else {
                batchDialogModel.setProperty("/MeterBefore", sNewValue);
                inputControl.setValueStateText(
                  "Before Used ต้องน้อยกว่า After Used"
                );
                inputControl.setValueState("Error");
              }
            }
          } else if (getLabelText.includes("After")) {
            this._AfterControl = oEvent.getSource();
            if (detectDecimal == true) {
              batchDialogModel.setProperty("/MeterAfter", sNewValue);
              inputControl.setValueStateText("ห้ามใส่เลขทศนิยม");
              inputControl.setValueState("Error");
            } else {
              if (parseFloat(BeforeModel) < sNewValue) {
                batchDialogModel.setProperty("/MeterAfter", sNewValue);
                inputControl.setValueState("None");
                if (this._BeforeControl) {
                  this._BeforeControl.setValueState("None");
                }
              } else {
                batchDialogModel.setProperty("/MeterAfter", sNewValue);
                inputControl.setValueStateText(
                  "After Used ต้องมากกว่า Before Used"
                );
                inputControl.setValueState("Error");
              }
            }
          } else {
            batchDialogModel.setProperty("/Temperature", sNewValue);
          }
          // this.calculateQtyL30(batchDialogModel.getObject("/"));
        } else if (getScreenType === "02") {
          if (getLabelText.includes("Before")) {
            this._BeforeControl = oEvent.getSource();
            if (parseFloat(AfterModel) >= sNewValue) {
              batchDialogModel.setProperty("/MeterBefore", sNewValue);
              inputControl.setValueState("None");
              if (this._AfterControl) {
                this._AfterControl.setValueState("None");
              }
            } else {
              batchDialogModel.setProperty("/MeterBefore", sNewValue);
              inputControl.setValueStateText(
                "Before Used ต้องน้อยกว่า After Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (getLabelText.includes("After")) {
            this._AfterControl = oEvent.getSource();
            if (parseFloat(BeforeModel) <= sNewValue) {
              batchDialogModel.setProperty("/MeterAfter", sNewValue);
              inputControl.setValueState("None");
              if (this._BeforeControl) {
                this._BeforeControl.setValueState("None");
              }
            } else {
              batchDialogModel.setProperty("/MeterAfter", sNewValue);
              inputControl.setValueStateText(
                "After Used ต้องมากกว่า Before Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (getLabelText.includes("Qty")) {
            batchDialogModel.setProperty("/Qty", sNewValue);
          }
        } else if (getScreenType === "03") {
          if (getLabelText.includes("Before")) {
            this._BeforeControl = oEvent.getSource();
            if (parseFloat(AfterModel) < sNewValue) {
              batchDialogModel.setProperty("/MeterBefore", sNewValue);
              inputControl.setValueState("None");
              if (this._AfterControl) {
                this._AfterControl.setValueState("None");
              }
            } else {
              batchDialogModel.setProperty("/MeterBefore", sNewValue);
              inputControl.setValueStateText(
                "Before Used ต้องมากกว่า After Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (getLabelText.includes("After")) {
            this._AfterControl = oEvent.getSource();
            if (parseFloat(BeforeModel) > sNewValue) {
              batchDialogModel.setProperty("/MeterAfter", sNewValue);
              inputControl.setValueState("None");
              if (this._BeforeControl) {
                this._BeforeControl.setValueState("None");
              }
            } else {
              batchDialogModel.setProperty("/MeterAfter", sNewValue);
              inputControl.setValueStateText(
                "After Used ต้องน้อยกว่า Before Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (getLabelText.includes("Qty")) {
            console.log(sNewValue);
            batchDialogModel.setProperty("/ConvertQty", sNewValue);
          }
        } else if (getScreenType === "04") {
          //calculateConvert
          var setQty;
          if (batchDialogModel.getProperty("/Unit") === "PC") {
            setQty = parseInt(sNewValue);
          } else {
            setQty = sNewValue;
          }
          batchDialogModel.setProperty("/Qty", setQty);
          // var getObject = batchDialogModel.getObject("/");
          // var conVertUnit = this.convertUom(
          //   getObject.Material,
          //   getObject.Plant,
          //   getObject.Batch,
          //   getObject.Unit,
          //   getObject.ConvertUnit,
          //   setQty,
          //   0
          // );
          // conVertUnit
          //   .then(
          //     function (oResult) {
          //       console.log(oResult);
          //       batchDialogModel.setProperty("/ConvertQty", oResult);
          //     }.bind(this)
          //   )
          //   .catch(function (oError) {
          //     batchDialogModel.setProperty("/ConvertQty", 0);
          //   });
        }
      },
      onChangeSampling: function (oEvent) {
        // console.log(oEvent.getSource().getParent().getParent());
        var sNewValue = oEvent.getParameter("value");
        var parentForm = oEvent.getSource().getParent().getParent().getParent();
        var batchDialogModel = this.oBatchDialog.getModel();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();

        if (getLabelText.includes("Sampling Qty")) {
          batchDialogModel.setProperty("/SamplingQty", sNewValue);
          batchDialogModel.setProperty(
            "/SamplingUnit",
            batchDialogModel.getProperty("/Unit")
          );
          batchDialogModel.setProperty("/LossQty", "0.000");
        } else if (getLabelText.includes("Loss Qty")) {
          batchDialogModel.setProperty("/LossQty", sNewValue);
          batchDialogModel.setProperty(
            "/LossUnit",
            batchDialogModel.getProperty("/Unit")
          );
          batchDialogModel.setProperty("/SamplingUnit", "");
          batchDialogModel.setProperty("/SamplingQty", "0.000");
        }
        console.log(getLabelText);
        // console.log(SamplingLoss.getSelectKey());
      },
      samplingSelect: function (oEvent) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        console.log(selectKey);
        var parentForm = oEvent.getSource().getParent().getParent().getParent();
        var getSamplingQty = this._FormElement(parentForm, 0, 8, 0);
        var getLossQty = this._FormElement(parentForm, 0, 9, 0);
        if (selectKey === "SamplingQty") {
          getSamplingQty.setEnabled(true);
          getLossQty.setEnabled(false);
        } else if (selectKey === "LossQty") {
          getLossQty.setEnabled(true);
          getSamplingQty.setEnabled(false);
        }
      },
      onSelect: function (oEvent) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        var batchDialogModel = this.oBatchDialog.getModel();
        batchDialogModel.setProperty("/DL", selectKey);
      },
      onSelectUom: function (oEvent) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        var batchDialogModel = this.oBatchDialog.getModel();
        if (batchDialogModel.getProperty("/ScreenType") === "02") {
          batchDialogModel.setProperty("/Unit", selectKey);
        } else if (batchDialogModel.getProperty("/ScreenType") === "03") {
        } else {
          console.log(true);
          if (this._PassDB.CWM === true) {
            batchDialogModel.setProperty("/ParallelUoM", selectKey);
          } else {
            batchDialogModel.setProperty("/ConvertUnit", selectKey);
          }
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
        sUnitOut,
        sQty,
        sTemp
      ) {
        if (parseFloat(sQty) > 0) {
          var encodedsQty = encodeURIComponent(sQty + "m");
          var TempDegree = encodeURIComponent(sTemp + "m");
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
          var result = await getConvertQty;
          return result;
        } else {
          return 0;
        }
      },
      onValueHelpProductCode: function (oEvent) {
        var sInputValue = oEvent.getSource().getValue();
        this._ProductCodeDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },

      onValueHelpStorage: function (oEvent) {
        // this.setStroageLocate = oEvent.getSource();
        var batchDialogModel = this.oBatchDialog.getModel();
        var oFilter = [];
        oFilter.push(
          new Filter(
            "ProductCode",
            FilterOperator.Contains,
            batchDialogModel.getProperty("/Material")
          )
        );
        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpBatchNo: function (oEvent) {
        var batchDialogModel = this.oBatchDialog.getModel();
        var oFilter = [];
        if (batchDialogModel.getProperty("/Location")) {
          oFilter.push(
            new Filter(
              "StorageLocation",
              FilterOperator.Contains,
              batchDialogModel.getProperty("/Location")
            )
          );
        }
        oFilter.push(
          new Filter(
            "ProductCode",
            FilterOperator.Contains,
            batchDialogModel.getProperty("/Material")
          )
        );
        console.log(oFilter);
        var sInputValue = oEvent.getSource().getValue();
        // var AddbatchForm = Fragment.byId(
        //   this.createId("addBatchDialog"),
        //   "addBatchForm"
        // );
        // var MaterialInput = this._FormElement(AddbatchForm, 0, 0, 0);
        // MaterialInput.attachSuggest(this.onSuggest.bind(this));
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var batchDialogModel = this.oBatchDialog.getModel();
        var oFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(
            new Filter(
              "ProductCode",
              FilterOperator.EQ,
              batchDialogModel.getProperty("/Material")
            ),
            new Filter("StorageLocation", FilterOperator.Contains, sValue)
            // new Filter("Description", FilterOperator.Contains, sValue)
          );
          // oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Batch") {
          oFilter.push(
            new Filter(
              "ProductCode",
              FilterOperator.EQ,
              batchDialogModel.getProperty("/Material")
            ),
            new Filter("Batch", FilterOperator.Contains, sValue)
          );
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

      _onFilterConfirm: async function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        var batchDialogModel = this.oBatchDialog.getModel();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        var getBatchObj = oSelectedItem[0].getObject();

        if (oDailogName == "Stroage") {
          batchDialogModel.setProperty(
            "/Location",
            getBatchObj.StorageLocation
          );
        } else if (oDailogName == "Batch") {
          batchDialogModel.setProperty("/Batch", getBatchObj.Batch);
          batchDialogModel.setProperty(
            "/Location",
            getBatchObj.StorageLocation
          );

          var oModel = this.getView().getModel("GIBatch");
          var productCodeList = oModel.getProperty("/ProductCodeList");
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === getBatchObj.ProductCode
          );
          batchDialogModel.setProperty("/ProdnSup", filteredProducts.ProdnSup);
          batchDialogModel.setProperty("/MatGrp", filteredProducts.MatGrp);
          if (batchDialogModel.getProperty("/ScreenType") === "01") {
            var getDen = await this.findDensity(
              batchDialogModel.getObject("/")
            );
            if (getDen) {
              batchDialogModel.setProperty("/Density", getDen);
            }
          }
          if (batchDialogModel.getProperty("/ScreenType") === "03") {
            batchDialogModel.setProperty("/OnHand", getBatchObj.URStock);
          }
        } else if (oDailogName == "Code") {
          batchDialogModel.setProperty("/Material", getBatchObj.ProductCode);
          // batchDialogModel.setProperty("/Batch", "");
          // batchDialogModel.setProperty("/BatchFlag", getBatchObj.BatchFlag);
          batchDialogModel.setProperty(
            "/MRPController",
            getBatchObj.MRPController
          );

          batchDialogModel.setProperty("/ProdnSup", getBatchObj.ProdnSup);
          batchDialogModel.setProperty("/MatGrp", getBatchObj.MatGrp);
          // batchDialogModel.setProperty("/CWM", getObj.CWM);
          var setUnit;
          if (
            batchDialogModel.getProperty("/InOut") == false &&
            batchDialogModel.getProperty("/ScreenType") == "02"
          ) {
            setUnit = "KG";
          } else {
            setUnit = getBatchObj.Unit;
          }

          batchDialogModel.setProperty("/Unit", setUnit);
          batchDialogModel.setProperty("/BaseUnit", getBatchObj.Unit);
          console.log(batchDialogModel.getProperty("/Unit"));
          console.log(getBatchObj);
          // getSuggestionItems
        }
      },

      _setSuggest: function (oEvent) {
        console.log(oEvent);
        var batchDialogModel = this.oBatchDialog.getModel();
        var getMat = batchDialogModel.getProperty("/Material");
        var aFilters = [];
        aFilters.push(
          new Filter("ProductCode", FilterOperator.Contains, getMat)
        );
        oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
        // // var sValue = oEvent.getParameter("suggestValue");
        // var oInput = oEvent.getSource();
        // var oBinding = oInput.getSuggestionItemsBinding();
        // var getMat = batchDialogModel.getProperty("/Material");
        // // Apply filter to suggestion items
        // if (oBinding) {
        //   var oFilter = new Filter(
        //     "ProductCode",
        //     FilterOperator.Contains,
        //     getMat
        //   );
        //   oBinding.filter([oFilter]);
        // }
      },
      onChangeSloc: function (oEvent) {
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }
        var batchDialogModel = this.oBatchDialog.getModel();
        batchDialogModel.setProperty("/Location", getInputValue);
      },
      onChangeBatch: async function (oEvent) {
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }
        var batchDialogModel = this.oBatchDialog.getModel();
        batchDialogModel.setProperty("/Batch", getInputValue);

        var oModel = this.getView().getModel("GIBatch");
        var filteredBatchHelp = oModel
          .getProperty("/BatchHelpList")
          .find((product) => product.Batch === getInputValue);
        if (filteredBatchHelp) {
          var filteredProducts = oModel
            .getProperty("/ProductCodeList")
            .find(
              (product) => product.ProductCode === filteredBatchHelp.ProductCode
            );
          batchDialogModel.setProperty(
            "/Location",
            filteredBatchHelp.StorageLocation
          );
          batchDialogModel.setProperty("/ProdnSup", filteredProducts.ProdnSup);
          batchDialogModel.setProperty("/MatGrp", filteredProducts.MatGrp);

          if (batchDialogModel.getProperty("/ScreenType") === "03") {
            batchDialogModel.setProperty("/Qty", filteredBatchHelp.URStock);
          }
        }
        if (batchDialogModel.getProperty("/ScreenType") === "01") {
          var getDen = await this.findDensity(batchDialogModel.getObject("/"));
          if (getDen) {
            batchDialogModel.setProperty("/Density", getDen);
          }
        }
      },
      onChangeMaterial: async function (oEvent) {
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }
        var batchDialogModel = this.oBatchDialog.getModel();
        batchDialogModel.setProperty("/Material", getInputValue);

        var oModel = this.getView().getModel("GIBatch");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var filteredProducts = productCodeList.find(
          (product) => product.ProductCode === getInputValue
        );

        batchDialogModel.setProperty("/Batch", "");
        batchDialogModel.setProperty("/Location", "");
        // batchDialogModel.setProperty("/BatchFlag", filteredProducts.BatchFlag);
        batchDialogModel.setProperty(
          "/MRPController",
          filteredProducts.MRPController
        );

        batchDialogModel.setProperty("/ProdnSup", filteredProducts.ProdnSup);
        batchDialogModel.setProperty("/MatGrp", filteredProducts.MatGrp);
        var setUnit;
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
      },
      _handleEdit: function (oEvent) {
        var GIBatchPage = this.getView().byId("GIBatch"),
          footerState = GIBatchPage.getShowFooter() ? false : true;
        GIBatchPage.setShowFooter(footerState);

        // var oTable = this.getView().byId("tableGIBatch");
        // var oBinding = oTable.getBinding("items");
        // if (footerState == true) {
        //   var getFilter = [new Filter("default", "NE", true)];
        //   oBinding.filter(getFilter);
        // } else {
        //   this._setBidingForm(this._PassDB.MRPController);
        // }

        // var oBinding = oTable.getBinding("items");
        // var oSorter = [new Sorter("temp", false), new Sorter("ItemNo", false)];

        // var getFilter = [
        //   new Filter("DeleteFlag", "NE", true),
        //   new Filter("BOM", "EQ", this.haveReqQty),
        // ];

        // if (
        //   this._PassDB.MRPController == "R01" ||
        //   this._PassDB.MRPController == "I01"
        // ) {
        //   getFilter.push(
        //     new Filter(
        //       "ScreenType",
        //       "EQ",
        //       this.getView().byId("ScreenType").getSelectedKey()
        //     )
        //   );
        // }
        // console.log(getFilter);

        // oBinding.filter(getFilter);
      },
      _handleCancel: function (oEvent) {
        var GIBatchPage = this.getView().byId("GIBatch"),
          footerState = GIBatchPage.getShowFooter() ? false : true;
        GIBatchPage.setShowFooter(footerState);

        // this._setBidingForm(this._PassDB.MRPController);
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
        var getTable = this.getView().byId("tableGIBatch");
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
        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oContext = oButton.getBindingContext("GIBatch");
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

      _handleUpdateOdata: async function (oType) {
        var getList = this.getView().byId("tableGIBatch");
        var aSelectedItems = getList.getSelectedItems();
        var oModel = this.getView().getModel("GIBatch");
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
          var oContext = oSelectedItem.getBindingContext("GIBatch");
          var oSelectedObject = oContext.getObject();
          var ComponentTemp = oModel.getProperty("/ComponentTemp");
          var ComponentList = oModel.getProperty("/ComponentList");

          var copieObject = {
            ...oSelectedObject,
          };
          copieObject.PostingDate = formatDateInput.DateFormat(PostDate);
          copieObject.Density = copieObject.Density.toString();
          copieObject.MeterAfter = copieObject.MeterAfter.toString();
          copieObject.MeterBefore = copieObject.MeterBefore.toString();
          copieObject.NetQty = copieObject.NetQty.toString();
          copieObject.PartFull = copieObject.PartFull.toString();
          copieObject.Temperature = copieObject.Temperature.toString();
          copieObject.GainLoss = copieObject.GainLoss.toString();
          copieObject.Size = copieObject.Size.toString();
          copieObject.Actual = copieObject.Actual.toString();
          copieObject.Qty = copieObject.Qty.toString();
          copieObject.ConvertQty = copieObject.ConvertQty.toString();
          copieObject.OnHand = copieObject.OnHand.toString();
          copieObject.ParallelQty = copieObject.ParallelQty.toString();
          copieObject.VolumeObs = copieObject.VolumeObs.toString();
          copieObject.ReqQty = copieObject.ReqQty.toString();
          copieObject.WithdrawQty = copieObject.WithdrawQty.toString();
          copieObject.SamplingQty = copieObject.SamplingQty.toString();
          copieObject.LossQty = copieObject.LossQty.toString();
          if (oType == "Cancel") {
            if (oSelectedObject.GI == true) {
              copieObject["GI_CANCEL"] = true;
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
                description: "",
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
                      description: "",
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
                copieObject.BOM = that.haveReqQty;

                if (copieObject.GI == true) {
                  oMessage = {
                    title: "รายการ: " + copieObject.ItemNo,
                    subtitle: "",
                    type: MessageType.Error,
                    message:
                      "ไม่สามารถโพสต์ได้เนื่องจากมีการนำรายการไปออกเอกสารแล้ว",
                    description:
                      "ไม่สามารถโพสต์ได้เนื่องจากมีการนำรายการไปออกเอกสารแล้ว",
                  };
                  getNotis.push(oMessage);
                } else if (parseFloat(copieObject.Qty) === 0) {
                  upDateList.push(
                    that.doMessageboxAction(copieObject, oSelectedObject)
                  );
                } else {
                  delete copieObject.temp;
                  delete copieObject.default;
                  delete copieObject.EditState;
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
            console.log(upDateList);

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
            } else {
              that._handleRefresh(oModel);
            }
          })
          .catch(function (err) {
            console.log(err);
          });
      },
      doMessageboxAction: function (item, oSelectedObject) {
        var oModel = this.getView().getModel("GIBatch");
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
