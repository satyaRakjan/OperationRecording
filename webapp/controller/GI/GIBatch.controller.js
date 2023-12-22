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
    "sap/ui/model/type/Float",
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
    FloatType,
    NumberFormat
  ) {
    "use strict";
    var MessageType = library.MessageType;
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

        this._ListPO = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

        this._OriginOrder = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("OriginOrder");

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
          VolumeObs: "",
          // PlanUoMObserve: "",
          CancelConfirm: false,
          SortString: this._PassDB.SortString,
          OrderItem: this._PassDB.OrderItem,
          temp: true,
          default: true,
        };
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "01"),
          new Filter("Material", "EQ", this._PCId),
          new Filter("OrderItem", "EQ", this._PassDB.OrderItem),
        ];
        var filterHelpBatch = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
        ];

        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterHelpBatch);
        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);
        var getStorageList = this.fetchOdata("BatchHelpSet", filterHelpBatch);

        var getStockList = this.fetchOdata("StockHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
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
          getOdata,
        ];

        var that = this;
        Promise.all(oDataPromises)
          .then(async function (results) {
            console.log(results);

            //Sloc
            var sLocDB = results[0].results;
            // var uniquesLoc = sLocDB;
            // if (that._PassDB.BatchFlag == true) {
            //   uniquesLoc = that.removeDuplicateSloc([...sLocDB]);
            // } else {
            //   uniquesLoc = sLocDB;
            // }
            // console.log(that.removeDuplicateSloc(sLocDB));
            oModel.setProperty("/StorageList", sLocDB);
            var TableFilterStroage = Fragment.byId(
              that.createId("filterStroage"),
              "StorageLocationDialog"
            );
            TableFilterStroage.setModel(oModel);

            //Batch
            var batchDB = results[1].results;

            oModel.setProperty("/BatchHelpList", [...batchDB]);

            var TableFilterBatch = Fragment.byId(
              that.createId("filterBatch"),
              "BatchNoDialog"
            );
            TableFilterBatch.setModel(oModel);
            //ProduCode
            var ProductCodeDB = results[2].results;
            oModel.setProperty("/ProductCodeList", [...ProductCodeDB]);
            ///getData
            var oDataDB = results[3].results;
            that.getTable.setBusy(false);
            var ComponentTemp = oModel.getProperty("/ComponentTemp");
            if (that.haveReqQty === true) {
              if (defaultBatch.Batch !== "") {
                var getBatch = [...oDataDB].filter(function (obj) {
                  return (
                    obj.DeleteFlag === false && obj.Batch === defaultBatch.Batch
                  );
                });
                if (getBatch.length == 0) {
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
                    defaultBatch.ProdnSup = filteredProducts.ProdnSup;
                    defaultBatch.MatGrp = filteredProducts.MatGrp;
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

            var Order = that._POId,
              Material = that._PCId,
              filterTemp = ComponentTemp.filter(function (component) {
                return (
                  component.Order === Order && component.Material === Material
                );
              });
            var addTempToDataCopie = [...oDataDB].concat([...filterTemp]);
            oModel.setProperty("/PO", that._POId);
            oModel.setProperty("/GI", that._PassDB);
            oModel.setProperty("/ComponentList", addTempToDataCopie);
            var getSelectedIcontab = that.getView().byId("ScreenType");
            if (sType === "Init") {
              var result = GIForm.findFormName(that._PassDB.MRPController)[0];
              if (result) {
                getSelectedIcontab.setSelectedKey(result.default);
                that._setBidingForm(getSelectedIcontab.getSelectedKey());
              }
            }
          })
          .catch(function (error) {
            MessageBox.error(error);
            console.error(error);
          });
        if (this._PassDB.BatchFlag == true) {
          // getStorageList
          //   .then(
          //     function (data) {
          //       var oDataCopie = [...data.results];
          //       console.log(oDataCopie);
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
          //     console.log(oError);
          //   });
        } else {
          // getStockList
          //   .then(
          //     function (data) {
          //       var oDataCopie = [...data.results];
          //       console.log(oDataCopie);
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
          //     console.log(oError);
          //   });
        }

        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PCId),
        ]);

        getUnit
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
              const uniqueArray = this.removeDuplicateObjects(oDataCopie);
              // uniqueArray.push(noSelcetObject);
              oModel.setProperty("/unitList", uniqueArray);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.log(oError);
          });
      },
      // removeDuplicateSloc: function (arr) {
      //   return arr.filter((obj, index, self) => {
      //     // obj.URStock = "";
      //     return (
      //       index ===
      //       self.findIndex((o) => o.StorageLocation === obj.StorageLocation)
      //     );
      //   });
      // },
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
      _FormElement: function (SForm, sIndex1, sIndex2) {
        var feildElement = SForm.getAggregation("formContainers")
          [sIndex1].getAggregation("formElements")
          [sIndex2].getAggregation("fields")[0];
        return feildElement;
      },

      _onAddBatch: function () {
        var oModel = this.getView().getModel("GIBatch");
        // var getConvertUnit = oModel.getProperty("/unitList");
        // console.log(getConvertUnit);
        var getListItem = oModel.getProperty("/ComponentList");
        var setUnit = this._PassDB.Unit;
        var setPlanUnit = "";
        var setDL = "";
        if (this._detectScreenType() === "01") {
          setPlanUnit = "L";
          setDL = "D/L;";
        }

        var setParallelUoM, ConvertUnit;
        if (this._PassDB.CWM === true) {
          setParallelUoM = "KG";
          ConvertUnit = "";
        } else {
          ConvertUnit = "KG";
          setParallelUoM = "";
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
          //ลบ PlanQtyObserve: "0.000",
          // PlanUoMObserve: setPlanUnit,
          ParallelQty: "0.000",
          ParallelUoM: setParallelUoM,
          CancelConfirm: false,
          SortString: this._PassDB.SortString,
          OrderItem: this._PassDB.OrderItem,
          temp: true,
        };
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
      _detectScreenType: function () {
        var result = "";
        var getSelectKey = this.getView().byId("ScreenType").getSelectedKey();
        result = getSelectKey;

        return result;
      },
      _checkValidate: function (sForm, sType) {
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

        var StroageLocation = this._FormElement(sForm, 0, 0);
        var BatchNo = this._FormElement(sForm, 0, 1);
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
          meTerBefore = this._FormElement(sForm, 1, 1);
          meTerAfter = this._FormElement(sForm, 1, 2);
          Temperature = this._FormElement(sForm, 0, 3);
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
            meTerBefore = this._FormElement(sForm, 1, 0);
            meTerAfter = this._FormElement(sForm, 1, 1);
            Qty = this._FormElement(sForm, 0, 3);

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
          } else if (detectScreen === "02") {
            meTerBefore = this._FormElement(sForm, 0, 2);
            meTerAfter = this._FormElement(sForm, 0, 3);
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
          Qty = this._FormElement(sForm, 0, 4);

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
          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            var oModel = this.getView().getModel("GIBatch");
            BatchObj["EditState"] = true;

            oModel.setProperty(getPath, BatchObj);
            // oModel.refresh(true);
          } else if (sType === "New") {
            ComponentList.push(BatchObj);
            ComponentTemp.push(BatchObj);
          }
          console.log(BatchObj);
          oModel.refresh(true);
          this.getView().byId("ScreenType").setSelectedKey(detectScreen);
          this.oBatchDialog.close();
        }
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

        var getFilter = [
          new Filter("DeleteFlag", "NE", true),
          new Filter("BOM", "EQ", this.haveReqQty),
          new Filter(
            "ScreenType",
            "EQ",
            this.getView().byId("ScreenType").getSelectedKey()
          ),
        ];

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
            setColumn = new Column({
              header: new Text({
                text: val.label,
              }),
              demandPopin: true,
              popinDisplay: "Inline",
              minScreenWidth: "Desktop",
            });
            var setUnit, setBaseUnit;
            setUnit = {
              path: "GIBatch>Unit",
            };
            setBaseUnit = {
              path: "GIBatch>BaseUnit",
            };
            // setUnit = {
            //   path: "GIBatch>Unit",
            // };
            // if (sMRP === "02") {
            //   setUnit = "KG";
            // } else {
            // setUnit = {
            //   path: "GIBatch>Unit",
            // };
            // }

            // if (sMRP === "02") {
            //   setBaseUnit = {
            //     path: "GIBatch>BaseUnit",
            //   };
            // } else {
            //   setBaseUnit = {
            //     path: "GIBatch>BaseUnit",
            //   };
            // }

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
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>NetQty",
                    type: "sap.ui.model.type.Float",
                    formatOptions: {
                      minFractionDigits: 2,
                      maxFractionDigits: 2,
                    },
                  },
                  unit: setUnit,
                });
              } else if (val.valueID === "Actual") {
                var setUnitActual;
                if (this._detectScreenType() === "02") {
                  if (this._PassDB.CWM === true) {
                    setUnitActual = "GIBatch>ParallelUoM";
                  } else {
                    setUnitActual = "GIBatch>ConvertUnit";
                  }
                } else {
                  setUnitActual = "GIBatch>Unit";
                }

                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GIBatch>Actual",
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
                // var setConvertUnit;
                // if (sMRP === "03") {
                //   setConvertUnit = "GIBatch>Unit";
                // } else {
                //   setConvertUnit = "GIBatch>ConvertUnit";
                // }
                var setConverQty, setConverUnit;
                if (this._detectScreenType() === "02") {
                  setConverQty = "GIBatch>Qty";
                  setConverUnit = "GIBatch>Unit";
                } else {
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
          result = "0.000";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/NetQty", result);
        }
        return this.formatNumberWithCommas(result);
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
              batchDialogModel.setProperty("/Actual", result.toFixed(2));
              batchDialogModel.setProperty("/ParallelQty", result.toFixed(2));
            } else {
              batchDialogModel.setProperty("/Actual", result.toFixed(2));
              batchDialogModel.setProperty("/ConvertQty", result.toFixed(2));
            }
          } else if (sScreenType == "03") {
            if (this._PassDB.CWM === true) {
              batchDialogModel.setProperty("/Actual", result.toFixed(2));
              batchDialogModel.setProperty("/ParallelQty", result.toFixed(2));
            } else {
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

        return this.formatNumberWithCommas(result);
      },

      calculatePartFull: function (
        Qty,
        Size,
        Before,
        After,
        sScreenType,
        sEmty
      ) {
        var ActualUsed = this.calculateActual(Before, After, sScreenType);
        var NetQty = this.calculateNetQty(Qty, Size);
        var result = parseFloat(NetQty) - parseFloat(ActualUsed);
        result = this.formatNumberWithCommas(result);
        if (isNaN(result)) {
          result = 0;
        }
        if (sEmty == true) {
          result = "0.000";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/PartFull", result);
        }

        return result;
      },
      calculateLG: function (Qty, Size, Before, After, sScreenType, sEmty) {
        var ActualUsed = this.calculateActual(Before, After, sScreenType);
        // parseFloat(this._PassDB.RequirementQty)
        var NetQty = this.calculateNetQty(Qty, Size);
        var result = parseFloat(ActualUsed) - parseFloat(NetQty);
        result = this.formatNumberWithCommas(result);
        if (isNaN(result)) {
          result = 0;
        }
        if (sEmty == false) {
          result = "0.000";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/GainLoss", result);
        }

        return result;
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
        return this.formatNumberWithCommas(result);
      },
      calculateQtyL30: async function (oBatchObj) {
        var VolumeObs =
          parseFloat(oBatchObj.MeterAfter) - parseFloat(oBatchObj.MeterBefore);
        var encodedVolumeObs = encodeURIComponent(VolumeObs + "m");
        var encodedTemperature = encodeURIComponent(
          parseFloat(oBatchObj.Temperature) + "m"
        );
        // console.log(VolumeObs);

        var encodedDensity = encodeURIComponent(
          parseFloat(oBatchObj.Density) + "m"
        );
        var getQtyL30 = new Promise((resolve, reject) => {
          var setPath =
            "/GetLiters30Set(Material='" +
            oBatchObj.Material +
            "',Plant='" +
            oBatchObj.Plant +
            "',Batch='" +
            oBatchObj.Batch +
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
        var L30 = await getQtyL30;
        if (typeof this.oBatchDialog !== "undefined") {
          var setL30 = L30;
          var batchDialogModel = this.oBatchDialog.getModel();
          if (oBatchObj.DL === "D/L") {
            setL30 = parseFloat(L30) * 10;
          }
          batchDialogModel.setProperty("/Actual", VolumeObs);
          batchDialogModel.setProperty("/Qty", setL30);
        }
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
          if (sTank === true) {
            setQty = sOnHand;
            setUnitIn = "DR";
            setUnitOut = "DR";
          } else if (sTank === false) {
            setQty = sActual;
            setUnitIn = "KG";
            setUnitOut = "DR";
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

        // batchDialogModel.setProperty("/Qty", setQty);
      },
      calculatePlanQtyObs: async function (sMat, sPlant, sBatch, sQty, sTemp) {
        // console.log(sQty);
        // console.log(sTemp);
        // console.log(sDen);
        var conVertUnit = await this.convertUom(
          sMat,
          sPlant,
          sBatch,
          "L30",
          "LOB",
          parseFloat(sQty),
          parseFloat(sTemp)
        );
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
        console.log(oBatchObj);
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
        console.log(Density);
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
          return this.formatNumberWithCommas(Size);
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
      _setUnitUom: function (sScreenType, sUnitOut, sUnit) {
        var result;
        if (sScreenType === "03") {
          result = "DR";
        } else if (sScreenType === "02") {
          result = sUnit;
        } else {
          result = sUnitOut;
        }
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

        // var that = this;
        switch (oValForm.valueID) {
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
                // liveChange: this.onChange.bind(this),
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
                  // description: setUnit,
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
              setUnitActual = setUnitUom;
            } else {
              setUnitActual = "/Unit";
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
                  valueLiveUpdate: true,
                  enabled: false,
                  editable: true,
                  description: {
                    path: setUnitActual,
                  },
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
                    path: "/Qty",
                  },
                  valueLiveUpdate: true,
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
            // EmptyTank;
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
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
                  selectedKey: {
                    parts: [
                      { path: "/ScreenType" },
                      { path: setUnitUom },
                      { path: "/Unit" },
                    ],
                    formatter: this._setUnitUom.bind(this),
                    // path: setUnitUom,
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
                }),
              ],
            });
            break;
        }

        return result;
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
          this.calculateQtyL30(batchDialogModel.getObject("/"));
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
          // var setQty;
          // if (batchDialogModel.getProperty("/Unit") === "PC") {
          //   setQty = parseInt(sNewValue);
          // } else {
          //   setQty = sNewValue;
          // }
          // batchDialogModel.setProperty("/Qty", setQty);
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
      onSelect: function (oEvent) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        var batchDialogModel = this.oBatchDialog.getModel();
        batchDialogModel.setProperty("/DL", selectKey);
        this.calculateQtyL30(batchDialogModel.getObject("/"));
      },
      onSelectUom: function (oEvent) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        var batchDialogModel = this.oBatchDialog.getModel();
        if (batchDialogModel.getProperty("/ScreenType") === "02") {
          batchDialogModel.setProperty("/Unit", selectKey);
        } else if (batchDialogModel.getProperty("/ScreenType") === "03") {
        } else {
          if (this._PassDB.CWM === true) {
            batchDialogModel.setProperty("/ParallelUoM", selectKey);
          } else {
            batchDialogModel.setProperty("/ConvertUnit", selectKey);
          }
        }

        // this.calculateQtyL30(batchDialogModel.getObject("/"));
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
        var encodedsQty = encodeURIComponent(sQty + "m");
        // GetLiters30S
        var TempDegree = encodeURIComponent(sTemp + "m");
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
            ")";
          console.log(setPath);
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {
              console.log(oData);
              resolve(oData.QuantityOut);
            },
            error: (oError) => {
              // console.log(oError);
              reject(0);
            },
          });
        });
        var result = await getConvertQty;
        return result;
      },
      onValueHelpStorage: function (oEvent) {
        // this.setStroageLocate = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      onValueHelpBatchNo: function (oEvent) {
        var batchDialogModel = this.oBatchDialog.getModel();
        var oFilter = [];
        if (batchDialogModel.getProperty("/Location")) {
          oFilter = [
            new Filter(
              "StorageLocation",
              FilterOperator.Contains,
              batchDialogModel.getProperty("/Location")
            ),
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
          // batchDialogModel.setProperty("/Batch", "");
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
              this.calculateQtyL30(batchDialogModel.getObject("/"));
            }
          }
          if (batchDialogModel.getProperty("/ScreenType") === "03") {
            batchDialogModel.setProperty("/OnHand", getBatchObj.URStock);
          }
        }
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
        console.log(filteredBatchHelp);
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
        }
        if (batchDialogModel.getProperty("/ScreenType") === "01") {
          var getDen = await this.findDensity(batchDialogModel.getObject("/"));
          console.log(getDen);
          if (getDen) {
            batchDialogModel.setProperty("/Density", getDen);
            this.calculateQtyL30(batchDialogModel.getObject("/"));
          }
        }
        if (batchDialogModel.getProperty("/ScreenType") === "03") {
          batchDialogModel.setProperty("/Qty", filteredBatchHelp.URStock);
        }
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
        var that = this;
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
                // if (that.haveReqQty === true) {
                //   copieObject.BOM = true;
                // } else {
                //   copieObject.BOM = false;
                // }

                copieObject.BOM = that.haveReqQty;

                copieObject.PostingDate = formatDateInput.DateFormat(PostDate);
                copieObject.Density = copieObject.Density.toString();
                copieObject.MeterAfter = copieObject.MeterAfter.toString();
                copieObject.MeterBefore = copieObject.MeterBefore.toString();
                copieObject.NetQty = copieObject.NetQty.toString();
                copieObject.PartFull = copieObject.PartFull.toString();
                copieObject.Temperature = copieObject.Temperature.toString();
                copieObject.GainLoss = copieObject.GainLoss.toString();
                copieObject.Size = copieObject.Size.toString();
                // copieObject.ScreenType = that._detectScreenType();
                copieObject.Actual = copieObject.Actual.toString();
                copieObject.Qty = copieObject.Qty.toString();
                copieObject.ConvertQty = copieObject.ConvertQty.toString();
                copieObject.OnHand = copieObject.OnHand.toString();
                copieObject.ParallelQty = copieObject.ParallelQty.toString();
                copieObject.VolumeObs = copieObject.VolumeObs.toString();
                copieObject.ReqQty = copieObject.ReqQty.toString();
                copieObject.WithdrawQty = copieObject.WithdrawQty.toString();
                // copieObject.PlanQtyObserve =
                //   copieObject.PlanQtyObserve.toString();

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

                  // if (that.doMessageboxAction(copieObject) !== false) {
                  //   if (oSelectedObject.temp === true) {
                  //     const indexTemp = ComponentTemp.findIndex(
                  //       (item) => item.ItemNo === oSelectedObject.ItemNo
                  //     );
                  //     ComponentTemp.splice(indexTemp, 1);
                  //   }
                  //   upDateList.push(that.doMessageboxAction(copieObject));
                  // }
                  // MessageBox.warning(
                  //   "รายการนี้ไม่ได้ระบุปริมาณ (Qty) ยืนยันการส่งหรือไม่?",
                  //   {
                  //     actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                  //     emphasizedAction: MessageBox.Action.OK,
                  //     onClose: function (sAction) {
                  //       if (sAction === "OK") {
                  //         delete copieObject.temp;
                  //         delete copieObject.default;
                  //         delete copieObject.EditState;
                  //         upDateList.push(copieObject);
                  //         if (oSelectedObject.temp === true) {
                  //           const indexTemp = ComponentTemp.findIndex(
                  //             (item) => item.ItemNo === oSelectedObject.ItemNo
                  //           );
                  //           ComponentTemp.splice(indexTemp, 1);
                  //         }
                  //       } else {
                  //       }
                  //     },
                  //   }
                  // );
                } else {
                  delete copieObject.temp;
                  delete copieObject.default;
                  delete copieObject.EditState;
                  if (oSelectedObject.temp === true) {
                    const indexTemp = ComponentTemp.findIndex(
                      (item) => item.ItemNo === oSelectedObject.ItemNo
                    );
                    ComponentTemp.splice(indexTemp, 1);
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
            } else {
              that._handleRefresh(oModel);
            }
          })
          .catch(function (err) {
            console.log(err);
          });
        // if (upDateList.length > 0) {
        //   console.log(true);
        //   var result = await that.createOdata(
        //     "ZPPE002LogSet",
        //     {
        //       ItemSet: upDateList,
        //     },
        //     oType
        //   );
        //   result.forEach((msg, index) => {
        //     getNotis.push(msg);
        //     if (aSelectedItems.length == index + 1) {
        //       that._handleRefresh(oModel);
        //       this._refreshView("Refresh");
        //     }
        //   });
        // } else {
        //   that._handleRefresh(oModel);
        // }
      },
      doMessageboxAction: function (item, oSelectedObject) {
        var oModel = this.getView().getModel("GIBatch");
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
                  }
                  //do something
                  //etc
                  resolve(item); // or some other variable
                } else {
                  resolve(null);
                  //do something elsea
                  //etc
                  // resolve(false); // or some other variable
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
