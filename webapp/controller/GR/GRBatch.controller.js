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
    return BaseController.extend("zppe0021.controller.GR.GRBatch", {
      formatter: customFormat,
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          GR: "",
          ComponentGI: "",
          Den30ComponentGI: "0.000",
          BatchGI: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageListGR: [],
          BatchHelpMCH1: [],
          messageNoti: [],
          unitList: [],
          ReasonMovement: [],
          FractionList: []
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


        this._FractionDialog = Fragment.load({
          id: this.createId("FractionDialog"),
          name: "zppe0021.view.fragment.FractionHelp",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

      },
      _onProductMatched: async function (oEvent) {
        this._PlantId = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._PassDB = oLocalStorage.get("ObjModel");
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._POModel = oLocalStorage.get("ListPOModel");
        this._TempModel = oLocalStorage.get("TempModel").GR;
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        console.log(this._PassDB)
        if (this._Combine !== " ") {
          this._currentPO = oEvent.getParameter("arguments").Combine;
        } else {
          this._currentPO = oEvent.getParameter("arguments").PO;

        }

        this.haveReqQty = parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;
        this._onClearMsg();



        this._reFetchOrder("Init");
      },
      _reFetchOrder: async function (sType) {
        var oModel = this.getView().getModel("GRBatch");
        var getComponentGI = await this.fetchOdata("ComponentListReserSet", [new Filter("ProductionOrder", "EQ", this._currentPO)]);
        console.log(getComponentGI)

        if (getComponentGI.results.length > 0) {
          var matCodeBom = getComponentGI.results.find(sVal => sVal.ProductCode.startsWith("F") || sVal.ProductCode.startsWith("I") || sVal.ProductCode.startsWith("S") || sVal.ProductCode.startsWith("R"));
          console.log(matCodeBom)
          if (matCodeBom) {
            oModel.setProperty("/BatchGI", matCodeBom.Batch)

          }
        }

        // var matCodeBom = getComponentGI.results.find(sVal => sVal.ProductCode.startsWith("F") || sVal.ProductCode.startsWith("I") || sVal.ProductCode.startsWith("S") || sVal.ProductCode.startsWith("R"));

        if (this._POModel.OrderType === "BL01" && this._POModel.MRPController === "I03") {

          if (getComponentGI.results.length > 0) {
            var filterComponentGI = getComponentGI.results.filter(obj =>
              !obj.MRPController.startsWith("P") && !obj.MRPController.startsWith("S")
            );
            var totalWithdrawalQty = filterComponentGI.reduce((sum, val) => {
              var qty = parseFloat(val.WithdrawalQty);
              var valudNumber = typeof qty === 'number' && !Number.isNaN(qty)
              return valudNumber ? sum + qty : sum;
            }, 0);
            var totalRequirementQty = filterComponentGI.reduce((sum, val) => {
              var qty = parseFloat(val.RequirementQty);
              var valudNumber = typeof qty === 'number' && !Number.isNaN(qty)
              return valudNumber ? sum + qty : sum;
            }, 0);

            oModel.setProperty("/ComponentGI", {
              sumWithdrawal: totalWithdrawalQty.toFixed(3),
              sumRequirement: totalRequirementQty.toFixed(3),
              GIUnit: getComponentGI.results[0].Unit,
              GIBaseUnit: getComponentGI.results[0].BaseUnit
            });
          }


        }

        if (this._POModel.OrderType.startsWith("DP") && this._PassDB.Unit === "L30") {
          // var getComponentDP = await this.fetchOdata("ComponentListReserSet", [new Filter("ProductionOrder", "EQ", this._currentPO)]);
          if (getComponentGI.results.length > 0) {
            var getMatGI = getComponentGI.results.find(obj => obj.ProductCode.startsWith("F") || obj.ProductCode.startsWith("V") || obj.ProductCode.startsWith("R") || obj.ProductCode.startsWith("I"));


            if (getMatGI) {
              var getMatDen30 = await this.Density30(getMatGI.ProductCode, getMatGI.Plant, getMatGI.Batch);

              oModel.setProperty("/Den30ComponentGI", getMatDen30)
              // density30
            }
            // Den30ComponentGI
          }
        }




        oModel.setProperty("/PO", this._POModel);
        var setFilter = [
          new Filter("Plant", "EQ", this._PlantId),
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
              console.log(getData)
              if (getData.length > 0) {
                var OriginObject = getData.find(item => item.ProductionOrder === that._POId);

                if (OriginObject) {
                  that._POModel.OrderStatus = OriginObject.OrderStatus
                  oModel.setProperty("/PO", that._POModel);
                }

              }
              that._refreshView(sType);

            }.bind(this)
          )
          .catch(function (oError) {

            that._refreshView(sType);
            console.error(oError);
          });




      },
      _refreshView: function (sType) {
        this.getTable = this.getView().byId("tableGRBatch");
        this.getTable.setBusy(true);
        this.BtnAdd = this.getView().byId("AddBatchBtn");
        this.BtnAdd.setBusy(true);
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = this.getView().getModel("GRBatch");
        // 

        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);

        var setDefualtScreenType = "01";;
        if (this._PlantId === "R002") {
          switch (this._POModel.OrderType) {
            case 'DT01':
              setDefualtScreenType = "03";
              // if( this._PassDB.MRPController === "R09"){
              //   setDefualtScreenType = "03";
              // }
              break;
            case 'DT03':
              if (this._PassDB.MRPController === "I04") {
                setDefualtScreenType = "03";
              }
              break;
            case 'BL01':
            case 'BL03':
              setDefualtScreenType = "03";
              break;
            case 'FL01':
              if (this._PassDB.MRPController === "I04" || this._PassDB.MRPController === "F70") {
                setDefualtScreenType = "01";
              }
              break;
            case 'PC01':
              if (this._PassDB.MRPController === "P01") {
                setDefualtScreenType = "01";
              }
              break;
            default:
              setDefualtScreenType = "01";
          }
        } else {
          if (
            this._PassDB.MRPController === "I01" &&
            this._POModel.OrderType.includes("BL") === true
          ) {
            setDefualtScreenType = "02";
          } else {
            setDefualtScreenType = "01";
          }
        }



        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "02"),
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
          // new Filter("Person", "EQ", this._POModel.Responsible),
          // new Filter("TransType", "EQ", "2"),
        ];

        var filterMapPerson = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("Person", "EQ", this._POModel.Responsible),
          new Filter("TransType", "EQ", "2"),
        ];

        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getBatchHelpMCH1 = this.fetchOdata("BatchHelp1Set", filterHelpBatch);
        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);
        // var getStorageList = this.fetchOdata("BatchHelpSet", filterSloc);

        var getStockList = this.fetchOdata("StockHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
        ]);
        // SlocHelpSet
        var setSlocHelp = this.fetchOdata("SlocHelpSet", filterSloc);
        var setMapPersonHelp = this.fetchOdata("MapPersonLocationSet", filterMapPerson);

        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PCId),
        ]);

        var getReason = this.fetchOdata("GetReasonMvtSet", [
          new Filter("TransType", "EQ", "02"),
        ]);

        var getFraction = this.fetchOdata("FractionHelpSet", [
        ]);

        var oDataPromises = [
          setMapPersonHelp,
          setSlocHelp,
          getBatchHelpMCH1,
          getProductList,
          getUnit,
          getOdata,
          getStockList,
          getFraction
        ];
        // var getStorageList = this.fetchOdata("SlocHelpSet", [
        //   new Filter("Plant", "EQ", this._PlantId),
        // ]);
        var filterComponent = [new Filter("ProductionOrder", "EQ", this._POId),
        new Filter("TransType", "EQ", "02"),
        new Filter("ProductCode", "EQ", this._PCId)];
        var getComponent = this.fetchOdata("ComponentListGRSet", filterComponent);
        var that = this;

        // oModel.setProperty("/PO", that._POModel);
        getComponent
          .then(
            function (data) {
              var oDataCopie = [...data.results];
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

            console.error(oError);
          });



        var ComponentTemp = oModel.getProperty("/ComponentTemp");

        Promise.all(oDataPromises)
          .then(async function (results) {

            var sLocDB;
            var mapSLoc = [...results[0].results];
            if (mapSLoc.length > 0) {

              sLocDB = mapSLoc;
            } else {
              sLocDB = results[1].results;
            }
            //sloc

            oModel.setProperty("/StorageListGR", sLocDB);
            var TableFilterStroage = Fragment.byId(
              that.createId("filterStroage"),
              "StorageLocationDialogGR"
            );
            TableFilterStroage.setModel(oModel);
            ///batch
            var batchDB = results[2].results;
            var batchGI = oModel.getProperty("/BatchGI");
            console.log(batchGI)
            if (batchGI)
              batchDB.sort((a, b) => {
                if (b.Batch === batchGI.batch) {

                  return 1; // Move b to first
                } else {
                  return -1;
                }

              });
            // BatchGI
            oModel.setProperty("/BatchHelpMCH1", [...batchDB]);
            var TableFilterBatch = Fragment.byId(
              that.createId("filterBatch"),
              "BatchpMCHDialog"
            );
            TableFilterBatch.setModel(oModel);
            //Material
            var ProductCodeDB = results[3].results;

            oModel.setProperty("/ProductCodeList", [...ProductCodeDB]);
            let matType = ProductCodeDB.filter(obj => obj.ProductCode === that._PCId);
            //Unit
            console.log(matType)
            var oDataUnit = results[4].results;

            // var setDefaultUnit = [{ UoM: "", UoMText: "" }];
            const uniqueArray = that.removeDuplicateObjects(oDataUnit);
            // var merageArr = setDefaultUnit.concat(oDataUnit);
            // uniqueArray.push(noSelcetObject);
            oModel.setProperty("/unitList", uniqueArray);

            let Fraction = results[7].results;
            oModel.setProperty("/FractionList", [...Fraction]);
            var TableFilterStroage = Fragment.byId(
              that.createId("FractionDialog"),
              "FractionDialog"
            );
            TableFilterStroage.setModel(oModel);


            //DB
            var oDataDB = results[5].results;

            console.log(oDataDB)

            if (that.haveReqQty === true && that._POModel.BatchNo !== "" && that._PassDB.BatchFlag === true) {
              var getBatch = [...oDataDB].filter(function (obj) {
                return (
                  obj.DeleteFlag === false && obj.Batch === that._POModel.BatchNo
                );
              });
              if (getBatch.length > 0) {


              } else {
                var defaultBatch = await that._BlankBatch("default", oModel);
                defaultBatch["Batch"] = that._POModel.BatchNo;
                defaultBatch["Location"] = that._POModel.Location;

                defaultBatch = await that.upDateDefaultBatch(oModel, defaultBatch);

                console.log(defaultBatch)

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

            if (defaultBatch) {
              var checkBatchDefault = addTempToDataCopie.find((obj) => obj.Batch === that._POModel.BatchNo && obj.DeleteFlag === false)

              if (checkBatchDefault) {

              } else {
                addTempToDataCopie.push(defaultBatch)

              }
            }


            oModel.setProperty("/ComponentList", addTempToDataCopie);
            var getSelectedIcontab = that.getView().byId("ScreenType");
            that.getTable.setBusy(false);

            if (sType === "Init") {
              getSelectedIcontab.setSelectedKey(setDefualtScreenType);

              that._setBidingForm(getSelectedIcontab.getSelectedKey());
              that.BtnAdd.setBusy(false);
            } else {
              that._setBidingForm(getSelectedIcontab.getSelectedKey());
              that.BtnAdd.setBusy(false);
            }
          })
          .catch(function (error) {
            console.error(error)
            // MessageBox.error(error);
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
            console.error(oError);
          });
      },

      getBatchStatus: async function (sScreenType, sItemNo, sType) {

        const oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "02"),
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

      upDateDefaultBatch: async function (oModel, sObj) {
        var BatchHelps = oModel.getProperty("/BatchHelpMCH1");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var filterBatchHelps = BatchHelps.find((batch) => batch.Batch === sObj.Batch);
        sObj.Default = true;
        if (filterBatchHelps) {

          var filteredProducts = productCodeList.find((product) => product.ProductCode === filterBatchHelps.ProductCode);
          if (filteredProducts) {

            // sObj.SelectUnit = sObj.Unit;
            // if (sObj.CWM === true && sObj.Unit === "KG") {
            //   sObj.ParallelUoM = filterBatchHelps.UoMParallel;
            //   sObj.ConvertUnit = "";
            // } else {
            //   sObj.ParallelUoM = "";
            //   if (filteredProducts.Unit === filterBatchHelps.UoMParallel) {
            //     sObj.ConvertUnit = "";
            //   } else {
            //     sObj.ConvertUnit = filterBatchHelps.UoMParallel;
            //   }
            // }
          }
          if (sObj.ScreenType === "02") {
            var getLastBatch = await this.findLastBatch(sObj.Order, sObj.Material, sObj.Plant, sObj.Location);

            // 
            sObj.LastBatch = getLastBatch.Batch;
            sObj.DensityLast = getLastBatch.Density;

          } else if (sObj.ScreenType === "03") {
            var getLastBatch = await this.findLastBatch(sObj.Order, sObj.Material, sObj.Plant, sObj.Location);
            sObj.LastBatch = getLastBatch.Batch;
            sObj.DensityLast = getLastBatch.Density;
            console.log(getLastBatch)

          }
          sObj.Density30 = await this.Density30(sObj.Material, sObj.Plant, sObj.Batch);
        }
        return sObj;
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
              // MessageBox.error(oError);
              reject(oError);
            },
          });
        });
      },
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msgList = [];
        // var copieArray = [...oVal.ItemSet];
        var msg;
        if (oType === "Post") {
          msg = "โพสต์";
        } else if (oType === "Delete") {
          msg = "ลบ";
        } else if (oType === "Cancel") {
          msg = "CancelGI";
        }

        oVal["ItemSet"].forEach(function (sObj, index) {
          delete sObj.Default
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
          GR: sTenp,
          GRUsed: tempModel.GRUsed,
          Flushing: tempModel.Flushing,
          TimeCon: tempModel.TimeCon,
          Damage: tempModel.Damage,
        });
      },

      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("GRBatch");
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
        let getObject,BatchStatus;
        let that = this;
        aSelectedItems.forEach(async function (oSelectedItem) {
          var oContext = oSelectedItem.getBindingContext("GRBatch");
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
      _onItemPress: async function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GRBatch");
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
        if (getObject.GI === true || getObject.GI_CANCEL === true) {
          MessageBox.warning(
            "รายการนี้มีการนำไปออกเอกสารแล้วไม่สามารถแก้ไขได้"
          );
           this._reFetchOrder("Refresh");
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
        var setScreenType = "";
        var getUnitUom = sModel.getProperty("/unitList");
        // var productCodeList = sModel.getProperty("/ProductCodeList");
        console.log(this._POModel.OrderType)
        if (sType === "default") {
          if (this._PlantId === "R002") {
            switch (this._POModel.OrderType) {
              case 'DT01':
                setScreenType = "03"
                // if( this._PassDB.MRPController === "R09"){
                //   setScreenType = "03";
                // }
                break;
              case 'DT03':
                if (this._PassDB.MRPController === "I04") {
                  setScreenType = "03";
                }
                break;
              case 'BL01':
              case 'BL03':
                setScreenType = "03";
                break;
              case 'FL01':
                if (this._PassDB.MRPController === "I04" || this._PassDB.MRPController === "F70") {
                  setScreenType = "01";
                }
                break;
              case 'PC01':
                console.log(this._PassDB.MRPController)
                if (this._PassDB.MRPController === "P01") {
                  setScreenType = "01";
                }
                break;
              default:
                setScreenType = "01";
            }
          } else {
            if (
              this._PassDB.MRPController === "I01" &&
              this._POModel.OrderType.includes("BL") === true
            ) {
              setScreenType = "02";
            } else {
              setScreenType = "01";
            }
          }

        } else {
          setScreenType = this._detectScreenType();
        }



        let setUnit = "";
        var setConvertUnit = "";
        var setParallelUom = "";
        var getConvertList = getUnitUom.find((obj) => obj.UoM !== this._PassDB.Unit);
        console.log(setScreenType)
        if (this._PassDB.CWM === true) {
          setUnit = this._PassDB.BaseUnit
          setParallelUom = "KG";
          if (getConvertList && this._detectScreenType() === "01") {
            var getConvertListUniq = getUnitUom.find((obj) => obj.UoM !== this._PassDB.BaseUnit && obj.UoM !== "KG");

            if (getConvertListUniq) {
              setConvertUnit = getConvertListUniq.UoM
            } else {
              setConvertUnit = getConvertList.UoM
            }
          }
        } else {
          setUnit = this._PassDB.Unit

          if (getConvertList) {
            setConvertUnit = getConvertList.UoM;
          }

          // setConvertUnit = getConvertList.UoM;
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


        // unitList

        //screenType this._detectScreenType()
        var defaultBatch = {
          Actual: "0.000",
          BOM: this.haveReqQty,
          Batch: "",
          DeleteFlag: false,
          Density: "0.000",
          Density30: "0.000",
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
          Unit: setUnit,
          BaseUnit: this._PassDB.BaseUnit,
          OrderType: this._POModel.OrderType,
          ProdnSup: this._PassDB.ProdnSup,
          MatGrp: this._PassDB.MatGrp,
          ScreenType: setScreenType,
          ReqQty: this._PassDB.RequirementQty,
          WithdrawQty: "0.000",
          EmptyTank: false,
          DL: "",
          CWM: this._PassDB.CWM,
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
          ReasonMvtDesc: "",
          SelectUnit: this._PassDB.Unit,
          DensityLast: "0.000",
          QtyObsBefore: "0.0000",
          QtyObsAfter: "0.0000",
          ManualL30: false,
          BatchFlag: this._PassDB.BatchFlag,
          temp: true,
          BTU: false,
          VolAfter: "0.000",
          VolBefore: "0.000",
          RefItem: "",

        };

        return defaultBatch
      },
      _onAddBatch: async function () {

        var oModel = this.getView().getModel("GRBatch");
        var newBatch = this._BlankBatch("AddNew", oModel);
        newBatch.ScreenType = this._detectScreenType();
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var aComponentList = oModel.getProperty("/ComponentTemp");
        var getListItem = oModel.getProperty("/ComponentList");
        var UnitList = oModel.getProperty("/unitList");
        var filteredProducts = productCodeList.find(
          (product) =>
            product.ProductCode === this._PCId
        );

        var setMatGrp, setProdnSup, setUnitCon, setUnitUoM, setUnitConvert, setDL = "";
        if (filteredProducts) {
          setMatGrp = filteredProducts.MatGrp
          setProdnSup = filteredProducts.ProdnSup
        } else {
          setMatGrp = "";
          setProdnSup = "";
        }



        var checkBaseUnit = this._PassDB.BaseUnit != this._PassDB.Unit;
        var getUoM = UnitList.find((obj) => obj.UoM === "KG");
        var checkUnitlength = UnitList.filter((obj) => obj.UoM !== this._PassDB.BaseUnit && obj.UoM !== "");
        var getConvertList = UnitList.find((obj) => obj.UoM !== this._PassDB.BaseUnit && obj.UoM !== "");
        var setParallelUoM = "";
        var setConvertUnit = "";
        let setUnit = "";
        if (this._PassDB.CWM === true) {
          setUnit = this._PassDB.BaseUnit;
          if (checkBaseUnit === true) {
            if (this._PassDB.Unit === "KG") {
              setParallelUoM = this._PassDB.Unit;
            } else {
              if (getUoM) {
                setParallelUoM = getUoM.UoM;
              } else {
                setConvertUnit = getConvertList.UoM
              }
            }
          } else {
            if (this._PassDB.Unit === "KG") {
              setParallelUoM = this._PassDB.Unit;
            } else {
              if (getUoM) {
                setParallelUoM = getUoM.UoM;
              } else {
                setConvertUnit = getConvertList.UoM
              }
            }
          }
        } else {
          setUnit = this._PassDB.Unit;
          if (getConvertList) {
            setConvertUnit = getConvertList.UoM
          } else {
            setConvertUnit = "";
          }
        }



        var newBatch = {
          Actual: "0.000",
          BOM: this.haveReqQty,
          Batch: "",
          DeleteFlag: false,
          Density: "0.000",
          DensityLast: "0.000",
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
          GI: false,
          GI_CANCEL: false,
          CancelConfirm: false,
          GainLoss: "0.000",
          ItemNo: this.generateRunningItemNo(getListItem),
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
          Unit: setUnit,
          BaseUnit: this._PassDB.BaseUnit,
          OrderType: this._POModel.OrderType,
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
          VolumeObs: "0.000",
          ConvertQty: "0.000",
          ConvertUnit: setConvertUnit,
          ParallelQty: "0.000",
          ParallelUoM: setParallelUoM,
          OrderItem: this._PassDB.OrderItem,
          ReasonMvt: "",
          ReasonMvtDesc: "",
          QtyObsBefore: "0.000",
          QtyObsAfter: "0.000",
          VolAfter: "0.000",
          VolBefore: "0.000",
          Density30: "0.000",
          SelectUnit: this._PassDB.Unit,
          CWM: this._PassDB.CWM,
          temp: true,
          ManualL30: false,
          BatchFlag: this._PassDB.BatchFlag,
          RefItem: ""
        };
        console.log(this._PassDB)
        console.log(newBatch)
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
        var productCodeList = oModel.getProperty("/ProductCodeList");

        var BatchHelpList = oModel.getProperty("/BatchHelpMCH1");
        var that = this;

        var checkValidate = [];
        var StroageLocation, BatchNo, Qty, DipBefore, DipAfter, TempBefore, TempAfter, checkBTU
        StroageLocation = this._FormElement(sForm, 0, 0);
        BatchNo = this._FormElement(sForm, 0, 1);
        if (BatchObj.ScreenType === "01") {
          Qty = this._FormElement(sForm, 0, 7);

          Qty.onChange();


        } else if (BatchObj.ScreenType === "02") {
          DipBefore = this._FormElement(sForm, 0, 3);
          DipAfter = this._FormElement(sForm, 0, 5);
          TempBefore = this._FormElement(sForm, 0, 4);
          TempAfter = this._FormElement(sForm, 0, 6);
          checkBTU = this._FormElement(sForm, 0, 7);

          DipBefore.onChange();
          DipAfter.onChange();
          TempBefore.onChange();
          TempAfter.onChange();

          if (parseFloat(BatchObj.DipBefore) > 0 && parseFloat(BatchObj.DipAfter) > 0) {
            if (BatchObj.BTU === false) {
              checkValidate.push(false);
              checkBTU.setValueState("Error");
              checkBTU.setValueStateText("Dip Before และ Dip After มากกว่า 0 กรุณาเลือก Blend TopUp");
            } else if (BatchObj.BTU === true) {
              checkBTU.setValueState("None");
              checkValidate.push(true);
            }
            // checkValidate.push(false);
          } else {
            checkBTU.setValueState("None");
          }


          if (BatchObj.BTU === true) {
            if (parseFloat(BatchObj.DipBefore) > 0 && parseFloat(BatchObj.DipAfter) > 0) {

            } else {
              if (parseFloat(BatchObj.DipBefore) === 0) {
                checkValidate.push(false);
                DipBefore.setValueState("Error");
                DipBefore.setValueStateText("เลือก Blend TopUp , ต้องระบุ Dip Before และ Dip After");
              } else {
                DipBefore.setValueState("None");
              }
              if (parseFloat(BatchObj.DipAfter) === 0) {
                checkValidate.push(false);
                DipAfter.setValueState("Error");
                DipAfter.setValueStateText("เลือก Blend TopUp , ต้องระบุ Dip Before และ Dip After");
              } else {
                DipAfter.setValueState("None");
              }
            }
          }
        } else if (BatchObj.ScreenType === "03") {
          var VolBefore = this._FormElement(sForm, 0, 5);
          var VolAfter = this._FormElement(sForm, 0, 6);
          if (parseFloat(BatchObj.VolBefore) > 0 && parseFloat(BatchObj.VolAfter) > 0) {
            if (parseFloat(BatchObj.VolBefore) > parseFloat(BatchObj.VolAfter)) {
              checkValidate.push(false);
              VolBefore.setValueState("Error");
              VolBefore.setValueStateText("Volume After ต้องมากกว่า Volume Before");

              VolAfter.setValueState("Error");
              VolAfter.setValueStateText("Volume Before ต้องน้อยกว่า Volume After");
            } else {
              checkValidate.push(true);

              VolAfter.setValueState("None");
              VolBefore.setValueState("None");



            }
          } else {

            // checkValidate.push(false);

          }
          console.log(BatchObj.BTU)
          if (BatchObj.BTU === true) {
            if (parseFloat(BatchObj.VolBefore) > 0) {
              checkValidate.push(true);

              VolAfter.setValueState("None");
              VolBefore.setValueState("None");

            } else {
              checkValidate.push(false);
              VolBefore.setValueState("Error");
              VolBefore.setValueStateText("กรณีเลือก Blend TopUp ,Volume Before ต่้องมากกว่า 0");
            }
          }


        }

        console.log(BatchObj)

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

        if (this._detectScreenType() === "01") {
          if (isNaN(BatchObj.Qty) || parseFloat(BatchObj.Qty) === 0) {
            Qty.setValueState("Error");
            Qty.setValueStateText("โปรดระบุ Receipt Qty");
            checkValidate.push(false);
          } else {
            Qty.setValueState("None");
            checkValidate.push(true);
          }
        }

        if (this._PassDB.BatchFlag == true) {
          if (BatchObj.Batch !== "") {
            if (checkBatch) {
              BatchNo.setValueState("None");
              checkValidate.push(true);
              that._createBatch(checkValidate, BatchObj, oModel, sType);
            } else {
              if (BatchObj.Batch.toUpperCase() === "N/A") {
                BatchNo.setValueState("None");
                checkValidate.push(true);
              } else {
                BatchNo.setValueState("Error");
                BatchNo.setValueStateText("ไม่มี Batch No. นี้ในรายการ");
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
                // checkValidate.push(false);
              }

            }
            // BatchNo.setValueState("None");
            // checkValidate.push(true);
          } else {


            if (this._PlantId === "R002") {
              console.log(this._POModel)
              if (this._POModel.OrderType === "DT03" || this._POModel.OrderType === "PC01" || this._POModel.OrderType === "DP01" || this._POModel.OrderType === "FL01") {
                BatchNo.setValueState("None");
                checkValidate.push(true);
                that._createBatch(checkValidate, BatchObj, oModel, sType);

              } else if (this._POModel.OrderType === "DT01") {
                let matType = productCodeList.find(obj => obj.ProductCode === that._PCId);
                console.log(matType)
                if (matType && matType.MatType === "ZC1") {
                  BatchNo.setValueState("None");
                  checkValidate.push(true);
                  that._createBatch(checkValidate, BatchObj, oModel, sType);

                } else if (matType && matType.MatType === "ZG1") {
                  BatchNo.setValueState("None");
                  checkValidate.push(true);
                  that._createBatch(checkValidate, BatchObj, oModel, sType);

                } else {
                  BatchNo.setValueState("Error");

                  BatchNo.setValueStateText("โปรดระบุ Batch No.");
                  checkValidate.push(false);
                }
              } else {
                BatchNo.setValueState("Error");

                BatchNo.setValueStateText("โปรดระบุ Batch No.");
                checkValidate.push(false);
              }
            }
            else {
              BatchNo.setValueState("Error");

              BatchNo.setValueStateText("โปรดระบุ Batch No.");
              checkValidate.push(false);
            }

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
          var setBatch;




          if (sType === "Edit") {
            // await this._TimeOutToCalConvert(val, index, sType);
            var getPath = this.oBatchDialog.getModel("Path");
            await this._TimeOutToCalConvert(BatchObj, 0, sType);
            var getObjectUpdate = callFunction.getDataModel(this.oBatchDialog, sType, 0);
            // var oModel = this.getView().getModel("GRBatch");
            getObjectUpdate.EditState = true;

            // BatchObj.Actual = BatchObj.Qty;
            oModel.setProperty(getPath, getObjectUpdate);


            if (BatchObj.Default && BatchObj.Default === true) {
              delete BatchObj.Default;
              this._TempModel.push(BatchObj)
              this._UpdateTemp(this._TempModel);
            } else {

            }

            oModel.refresh(true);
            this.oBatchDialog.setBusy(false);
            this.oBatchDialog.close();
          } else if (sType === "New") {
            // BatchObj.Actual = BatchObj.Qty;
            await this._TimeOutToCalConvert(BatchObj, 0, sType);
            var getObjectUpdate = callFunction.getDataModel(this.oBatchDialog, sType, 0);

            ComponentList.push(getObjectUpdate);
            this._TempModel.push(getObjectUpdate)
            // ComponentTemp.push(BatchObj);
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
        if (BatchObj.ScreenType === "01") {
          Qty = this._FormElement(sForm, 0, 4);
          Qty.onChange()

        } else if (BatchObj.ScreenType === "02") {
          DipBefore = this._FormElement(sForm, 0, 3);
          DipAfter = this._FormElement(sForm, 0, 4);
          TempBefore = this._FormElement(sForm, 0, 5);
          TempAfter = this._FormElement(sForm, 0, 6);

          DipBefore.onChange()
          DipAfter.onChange()
          TempBefore.onChange()
          TempAfter.onChange()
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
        var oModel = this.getView().getModel("GRBatch");
        var OrderStatus = oModel.getProperty("/PO/OrderStatus");
        // var setTableType = OrderStatus !== 'TECO' ? "DetailAndActive" : "Inactive";
        var setTableType = (OrderStatus !== 'TECO' && OrderStatus !== 'CLSD') ? "DetailAndActive" : "Inactive";

        var oTable = this.getView().byId("tableGRBatch");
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
          path: "GRBatch>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: setTableType,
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

            } else if (val.valueID === "ManualL30") {

            } else if (val.valueID === "BTU") {
              setColumn = new Column({
                header: new Text({ text: val.label }),
                demandPopin: true,
                popinDisplay: "Inline",
                minScreenWidth: "Desktop",
              });

            } else if (val.valueID === "SUMGI") {

            } else if (val.valueID === "DensityBom") {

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
                  number: {
                    path: "GRBatch>/GR/RequirementQty", type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma
                  },
                  unit: val.unitPath,
                });
              } else if (val.valueID === "WithdrawalQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>/GR/WithdrawalQty", type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma
                  },
                  unit: val.unitPath,
                });
              } else if (val.valueID === "ParallelQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: 'GRBatch>ParallelQty', type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma
                  },
                  unit: {
                    path: 'GRBatch>ParallelUoM'
                  },
                });
              }
              else if (val.valueID === "ConvertQty") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: 'GRBatch>ConvertQty',
                    type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma

                  },
                  unit: {
                    path: 'GRBatch>ConvertUnit'

                  },
                });
              } else if (val.valueID === "VolumeObs") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>Qty", type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma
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
                    path: "GRBatch>" + val.valueID, type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma

                  },
                  unit: val.unitPath,
                });
              }
            } else {
              if (val.valueID === "Density") {
                setRow = new sap.m.ObjectNumber({
                  number: {
                    path: "GRBatch>DensityLast", type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma

                  },
                });
              } else if (val.valueID === "SelectUnit") {

              } else if (val.valueID === "ManualL30") {

              } else if (val.valueID === "BTU") {
                setRow = new sap.m.CheckBox({
                  selected: {
                    path: "GRBatch>BTU",
                  },
                  enabled: false
                });
              } else if (val.valueID === "SUMGI") {

              } else if (val.valueID === "DensityBom") {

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
                    path: "GRBatch>Size", type: "sap.ui.model.type.Float",
                    formatOptions: customFormat.formatComma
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
            enabled: {
              path: "GRBatch>/PO/OrderStatus",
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
      calculateQty: function (VolBefore, VolAfter, sIndex, sType) {

        var result = parseFloat(VolAfter) - parseFloat(VolBefore);
        if (isNaN(result)) {
          result = 0;
        }
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/Qty", result);
          // console.log(batchDialogModel.getObject())
          var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
          this._PassValueToCalConvert(getObject, sIndex, sType);


        }
        return customFormat.FormatCurrency(result);
      },
      calculateLossGain: function (Qty, RequirementQty, sIndex, sType) {

        var result = parseFloat(RequirementQty) - parseFloat(Qty);
        if (isNaN(result)) {
          result = 0;
        }
        console.log(result)
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          batchDialogModel.setProperty("/LossGainQty", result);
          // console.log(batchDialogModel.getObject())
          // var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
          // console.log(getObject)
          // this._PassValueToCalConvert(getObject, sIndex, sType);


        }
        return customFormat.FormatCurrency(result);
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


      calculateObserve: function (Before, After) {
        var result = parseFloat(After) - parseFloat(Before);
        if (isNaN(result)) {
          result = 0;
        }
        return result;
      },

      findLastBatch: async function (sPoOrder, sProductCode, sPlant, sSloc) {
        try {
          var getLastBatch = new Promise((resolve, reject) => {
            var setPath =
              "/LastBatchSet(ProductionOrder='" +
              encodeURIComponent(sPoOrder) +
              "',ProductCode='" +
              encodeURIComponent(sProductCode) +
              "',Plant='" +
              encodeURIComponent(sPlant) +
              "',StorageLocation='" +
              encodeURIComponent(sSloc) +
              "')";


            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData)
                resolve(oData);
              },
              error: (oError) => {
                console.error(oError)
                reject({
                  Batch: "",
                  Density: "0.000"
                });
              },
            });
          });

          var setLastBatch = await getLastBatch;
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            if (setLastBatch) {
              console.log(setLastBatch)
              batchDialogModel.setProperty("/LastBatch", setLastBatch.Batch);
              batchDialogModel.setProperty("/DensityLast", setLastBatch.Density);
              // this.findDensity(sProductCode, sPlant, setLastBatch)
            }
          }
          return setLastBatch;
        } catch (oError) {
          console.error(oError)
          return oError
        }

      },
      Density30: async function (sMat, sPlant, sBatch) {
        // var encodesBatch = encodeURI(sBatch);
        if (sBatch && sPlant && sMat) {
          var getDensity = new Promise((resolve, reject) => {
            var setPath =
              "/GetDensitySet(Material='" +
              encodeURIComponent(sMat) +
              "',Plant='" +
              encodeURIComponent(sPlant) +
              "',Batch='" +
              encodeURIComponent(sBatch) +
              "')";

            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {

                resolve(oData.Density30);
              },
              error: (oError) => {
                console.error(oError)
                reject(0.000);
              },
            });
          });
          var Density = await getDensity;
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();
            if (Density) {
              batchDialogModel.setProperty("/Density30", Density);
              // this.findDensity(sProductCode, sPlant, setLastBatch)
            }
          }
          // 
          // var Density = await getDensity;
          return Density;
        }

      },
      findDensity: async function (Material, Plant, Batch) {
        try {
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

          // if (typeof this.oBatchDialog !== "undefined") {
          //   var batchDialogModel = this.oBatchDialog.getModel();
          //   if (parseFloat(Density) > 0) {
          //     batchDialogModel.setProperty("/DensityLast", Density);
          //   } else {
          //     var getDenStandard = await this.findDenStd(Material);
          //     batchDialogModel.setProperty("/DensityLast", getDenStandard);
          //   }

          //   // batchDialogModel.setProperty("/Density", Density);
          // }
          return Density;
        } catch (error) {
          console.error(error)
          // MessageBox.Error(error);
          return 0
        }
      },
      findDenStd: async function (sMaterial) {
        try {
          var getDenStandard = new Promise((resolve, reject) => {
            var setPath =
              "/GetStdDensitySet(Material='" +
              String(sMaterial) +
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
          return getDenStandard
        } catch (error) {
          MessageBox.Error(error);
          return 0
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
          MessageBox.Error(error);
          return 0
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
            oInputHelp = new Input({
              enabled: this._PassDB.BatchFlag,
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "GRBatch>/BatchHelpMCH1",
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
            var setValueQty;
            if (oContext.ScreenType === "03") {
              setValueQty = {
                parts: [
                  { path: callFunction.formatPath("02", sType, "VolBefore") },
                  { path: callFunction.formatPath("02", sType, "VolAfter") },
                  {
                    value: sIndex,
                  },
                  {
                    value: sType,
                  },
                ],
                formatter: this.calculateQty.bind(this),
              }
            } else {
              setValueQty = {
                path: "/Qty", type: 'sap.ui.model.type.Float',
                formatOptions: customFormat.formatComma(),
                constraints: customFormat.formatConstraint()
              }
            }

            // type: 'sap.ui.model.type.Float'
            var setFeild = [
              new Input({
                value: setValueQty,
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
          case "SUMGI":
            var visibleSumGI = false;
            if (this._POModel.OrderType === "BL01" && this._POModel.MRPController === "I03") {
              visibleSumGI = true;
            }
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: visibleSumGI,
              fields: [
                new Input({
                  value: { path: "GRBatch>/ComponentGI/sumWithdrawal", type: 'sap.ui.model.type.Float' },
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
          case "Density30":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    path: "/Density30", type: 'sap.ui.model.type.Float'
                  },
                  valueLiveUpdate: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "DensityBom":
            var setDenBom = false;
            if (this._POModel.OrderType.startsWith("DP") && this._PassDB.Unit === "L30") {
              setDenBom = true;
            }
            // this._POModel.OrderType.startsWith("DP") && this._PassDB.Unit === "L30"
            result = new FormElement({
              visible: setDenBom,
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    path: "GRBatch>/Den30ComponentGI", type: 'sap.ui.model.type.Float'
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

          case "QtyObserve":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    path: "/Qty"
                    // parts: [{ path: "/MeterBefore" }, { path: "/MeterAfter" }],
                    // formatter: this.calculateObserve.bind(this),
                  },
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
                  enabled: {
                    parts: [
                      {
                        value: "ConvertQty",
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
                    path: "/DipBefore", type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatCommaWithOutDecimal(),
                    constraints: customFormat.formatConstraint()
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'DipBefore', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'DipBefore', sType, sIndex);
                  }.bind(this),
                  valueLiveUpdate: true,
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
                    path: "/DipAfter", type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatCommaWithOutDecimal(),
                    constraints: customFormat.formatConstraint()
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'DipAfter', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'DipAfter', sType, sIndex);
                  }.bind(this),
                  valueLiveUpdate: true,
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
                path: "/LastBatch"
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
                      {
                        path: "/ManualL30",
                      },
                      {
                        path: "/QtyObsBefore",
                      },
                    ],
                    formatter: this.convertObsBefore.bind(this),
                  },
                  // valueLiveUpdate: true,
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'QtyObsBefore', sType, sIndex);
                  }.bind(this),
                  enabled: {
                    path: "/ManualL30",
                  },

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

                  valueLiveUpdate: true,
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
                    parts: [
                      {
                        path: "/Location",
                      },
                      {
                        path: "/DensityLast",
                      },
                      {
                        path: "/QtyObsBefore",
                      },
                      {
                        path: "/QtyObsAfter",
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
                  // setUnit,
                  enabled: false,
                  description: "L30",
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
                    parts: [
                      {
                        path: "/Order",
                      },
                      {
                        path: "/DensityLast",
                      },
                      {
                        path: "/TempAfter",
                      },
                      {
                        path: "GRBatch>/GR/RequirementQty"
                      },
                    ],
                    formatter: this.convertEstimate.bind(this),
                  },
                  valueLiveUpdate: true,
                  enabled: false,
                }),
              ],
            });
            break;
          case "ParallelQty":
            var setFieldConvert = [];
            var convertInput = new Input({
              value: {
                path: callFunction.formatPath("02", sType, "ParallelQty"), type: 'sap.ui.model.type.Float'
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
          case "BTU":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.CheckBox({
                  selected: {
                    path: callFunction.formatPath("02", sType, "BTU"),
                  },
                  valueLiveUpdate: true,
                  enabled: true,
                }),
              ],
            });
            break;
          case "ManualL30":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.CheckBox({
                  selected: {
                    path: callFunction.formatPath("02", sType, "ManualL30"),
                  },
                  valueLiveUpdate: true,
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
                        path: callFunction.formatPath("02", sType, "ConvertUnit")
                      },
                      visible: {
                        parts: [
                          { value: "ConvertUnit" },
                          { path: callFunction.formatPath("02", sType, "ConvertUnit") },
                          { path: callFunction.formatPath("02", sType, "CWM") },
                          { path: callFunction.formatPath("02", sType, "ScreenType") },
                          { path: callFunction.formatPath("02", sType, "Unit") },
                          { path: callFunction.formatPath("02", sType, "BaseUnit") },
                        ],
                        formatter: this._setUnitConvert.bind(this),
                      }
                    }),
                    new sap.m.RadioButton({
                      text: {
                        path: callFunction.formatPath("02", sType, "ParallelUoM")
                      },
                      visible: {
                        parts: [
                          { value: "ParallelUoM" },
                          { path: callFunction.formatPath("02", sType, "ParallelUoM") },
                          { path: callFunction.formatPath("02", sType, "CWM") },
                          { path: callFunction.formatPath("02", sType, "ScreenType") },
                          { path: callFunction.formatPath("02", sType, "Unit") },
                          { path: callFunction.formatPath("02", sType, "BaseUnit") },
                        ],
                        formatter: this._setUnitConvert.bind(this),
                      }
                    }),

                  ]

                })
              ],
            });
            break;
          case "VolBefore":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: setEnable,
                  value: {
                    path: callFunction.formatPath("02", sType, "VolBefore"), type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma2Digit(),
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'VolBefore', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'VolBefore', sType, sIndex);
                  }.bind(this),

                  editable: true,
                  // valueLiveUpdate: true,
                }),
              ],
            });
            break;
          case "VolAfter":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: setEnable,
                  value: {
                    path: callFunction.formatPath("02", sType, "VolAfter"), type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma2Digit(),
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'VolAfter', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'VolAfter', sType, sIndex);
                  }.bind(this),

                  editable: true,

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
                  enabled: false,

                  value: {
                    parts: [
                      { path: callFunction.formatPath("02", sType, "Qty") },
                      { path: callFunction.formatPath("02", sType, "ReqQty") },
                      { value: sIndex, },
                      { value: sType, },
                    ],
                    formatter: this.calculateLossGain.bind(this),
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'LossGainQty', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'LossGainQty', sType, sIndex);
                  }.bind(this),

                  editable: true,

                }),
              ],
            });

            break;
          case "RefItem":
            oInputHelp = new Input({
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "GRBatch>/FractionList",
                template: new sap.ui.core.Item({
                  text: "{GRBatch>Fraction}",
                }),
              },
              valueHelpRequest: this.onValueHelpFraction.bind(this),
              value: {
                path: "/RefItem",
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggestionItemSelected: function (oEvent) {
                this.onChangeFraction(oEvent, sType, sIndex);
              }.bind(this),
              liveChange: function (oEvent) {
                this.onChangeFraction(oEvent, sType, sIndex);
              }.bind(this),
              change: function (oEvent) {
                this.onChangeFraction(oEvent, sType, sIndex);
              }.bind(this),
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });

            break;

        }

        return result;
      },
      visibleFieldInput: function (sProperty, sUse, sScreenType, sSelectUnit, sUnit, sParallelUoM, sConvertUnit, sCWM) {
        var result;
        try {
          if (sProperty === "Qty") {
            if (sScreenType === "03") {
              if (sUse === "Enabled") {
                result = false
              } else if (sUse === "Visible") {
                result = true
              }
            } else {
              if (sUse === "Enabled") {
                if (sSelectUnit === sUnit) {
                  result = true
                } else {
                  result = false
                }
              } else if (sUse === "Visible") {
                result = true
              }
            }

          } else if (sProperty === "ConvertQty") {

            if (sUse === "Enabled") {
              if (sSelectUnit === sConvertUnit) {
                result = true
              } else {
                result = false
              }
            } else if (sUse === "Visible") {
              result = true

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
                    result = true;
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
      _setUnitConvert: function (sType, sConvertUnit, sCWM, sScreenType, sUnit, sBaseUnit) {
        if (sCWM === true) {
          return true;
        } else {
          if (sType === "ParallelUoM") {
            return false;
          } else {
            return true;
          }

        }
        // if (sType === "ConvertQty") {
        //   result = sConvertUnit
        // } else if (sType === "ParallelQty") {
        //   if (sCWM === true && sParallelUoM === "KG") {
        //     result = sParallelUoM
        //   }
        // } else if (sType === "SelectUnit") {
        //   if (sCWM === true && sParallelUoM === "KG") {
        //     result = sParallelUoM

        //   } else {
        //     result = sConvertUnit

        //   }

        // }

      },
      _setUnitUom: function (sType, sConvertUnit, sParallelUoM, sCWM, sScreenType, sUnit, sBaseUnit) {
        var result;
        if (sType === "ConvertQty") {
          result = sConvertUnit
        } else if (sType === "ParallelQty") {
          if (sCWM === true && sParallelUoM === "KG") {
            result = sParallelUoM
          }
        } else if (sType === "SelectUnit") {
          if (sCWM === true && sParallelUoM === "KG") {
            result = sParallelUoM

          } else {
            result = sConvertUnit

          }

        }
        // var result;
        // if (sCWM === true && sParallelUoM === "KG") {
        //   result = sParallelUoM;
        // } else {
        //   result = sConvertUnit;
        // }
        return result;
      },
      setSelectUnit: function (sUnit, sConvertUnit, sParallelUoM, sSelectUnit) {
        if (sSelectUnit === sUnit) {
          return 0
        } else if (sSelectUnit === sConvertUnit) {
          return 1
        } else if (sSelectUnit === sParallelUoM) {
          return 2
        }
        // if (sSelectUnit === sUnit) {
        //   return 0
        // } else if (sSelectUnit === sConvertUnit || sSelectUnit === sParallelUoM) {
        //   return 1
        // }

      },
      onSelectUnit: function (oEvent, sProperty, sIndex, sType) {
        var getSelectedIndex = oEvent.getSource().getSelectedIndex()
        var batchDialogModel = this.oBatchDialog.getModel();
        var getText = oEvent.getSource().getSelectedButton().getText();
        var getObj = batchDialogModel.getObject("/");
        if (getSelectedIndex === 0) {
          batchDialogModel.setProperty("/SelectUnit", getObj.Unit);
        } else {
          if (getObj.CWM === true && getText === "KG") {
            batchDialogModel.setProperty("/SelectUnit", getObj.ParallelUoM);
          } else if (getText === getObj.Unit) {
            batchDialogModel.setProperty("/SelectUnit", getObj.Unit);
          } else {
            batchDialogModel.setProperty("/SelectUnit", getObj.ConvertUnit);

          }
        }
        // if (getSelectedIndex === 0) {
        //   batchDialogModel.setProperty("/SelectUnit", getObj.Unit);
        // } else {
        //   if (getObj.CWM === true && getObj.ParallelUoM === "KG") {
        //     batchDialogModel.setProperty("/SelectUnit", getObj.ParallelUoM);
        //   } else {
        //     batchDialogModel.setProperty("/SelectUnit", getObj.ConvertUnit);
        //   }
        // }
      },
      onSelectUom: function (oEvent, sType, sIndex) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        var batchDialogModel = this.oBatchDialog.getModel();
        var getObject = batchDialogModel.getObject("/")
        if (sType === "ConvertQty") {
          batchDialogModel.setProperty("/ConvertUnit", selectKey);
          if (getObject.CWM === true && selectKey === "KG") {
            // batchDialogModel.setProperty("/ParallelUoM", selectKey);
            // batchDialogModel.setProperty("/ConvertUnit", "");
          } else {
            // batchDialogModel.setProperty("/ConvertUnit", selectKey);
            // batchDialogModel.setProperty("/ParallelUoM", "");
          }
          this._PassValueToCalConvert(getObject, sIndex, sType)
        }
      },
      _TimeOutToCalConvert: function (sGetObj, sIndex, sType) {
        return new Promise((resolve) => {
          setTimeout(() => {
            this.calculateConvert(
              sGetObj.DensityLast,
              sGetObj.Density30,
              sGetObj.ConvertUnit,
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
              sGetObj.LastBatch,
              sGetObj.ScreenType,
              sGetObj.SelectUnit,
              sIndex,
              sType)
            resolve();
          }, 2000); // 1 second delay
        });

      },
      _PassValueToCalConvert: function (sGetObj, sIndex, sType) {

        this.calculateConvert(
          sGetObj.DensityLast,
          sGetObj.Density30,
          sGetObj.ConvertUnit,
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
          sGetObj.LastBatch,
          sGetObj.ScreenType,
          sGetObj.SelectUnit,
          sIndex,
          sType)
      },
      onChange: async function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var sNewValue = oEvent.getParameter("value");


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

        } else if (getObject.ScreenType === "02") {
          if (sProperty === "DipBefore") {

          } else if (sProperty === "DipAfter") {

          } else if (sProperty === "TempBefore") {
          } else if (sProperty === "TempAfter") {
          }
        } else if (getObject.ScreenType === "03") {
          if (sProperty === "VolBefore") {
            this._BeforeControl = oEvent.getSource();
            // if (detectDecimal == true) {
            //   inputControl.setValueStateText("ห้ามใส่เลขทศนิยม");
            //   inputControl.setValueState("Error");
            // } else {
            if (parseFloat(getObject.VolBefore) > sNewValue) {
              inputControl.setValueState("None");
              if (this._AfterControl) {
                this._AfterControl.setValueState("None");
              }
            } else {
              inputControl.setValueStateText(
                "Volume Before ต้องน้อยกว่า Volume After"
              );
              inputControl.setValueState("Error");
            }
            // }
          } else if (sProperty === "VolAfter") {
            this._AfterControl = oEvent.getSource();
            // if (detectDecimal === true) {
            //   inputControl.setValueStateText("ห้ามใส่เลขทศนิยม");
            //   inputControl.setValueState("Error");
            // } else {

            if (parseFloat(getObject.VolBefore) < sNewValue) {

              inputControl.setValueState("None");
              if (this._BeforeControl) {
                this._BeforeControl.setValueState("None");
              }
            } else {
              inputControl.setValueStateText(
                "Volume After ต้องมากกว่า Volume Before"
              );
              inputControl.setValueState("Error");
            }
            // }
          }

        }
      },
      onSubmit: function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();

        var cleanedStr = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var sNewValue;
        if (sProperty === "TempAfter" || sProperty === "TempBefore") {
          sNewValue = parseFloat(cleanedStr).toFixed(2);
        } else if (sProperty === "QtyObsBefore" || sProperty === "QtyObsAfter") {
          sNewValue = parseFloat(cleanedStr).toFixed(4);
        } else {
          sNewValue = parseFloat(cleanedStr).toFixed(3);
        }

        if (sProperty === "DipBefore" || sProperty === "DipAfter") {
          sNewValue = parseInt(cleanedStr);
        }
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
        } else if (getObject.ScreenType === "02") {
          if (sProperty === "DipBefore") {

            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "DipBefore", sNewValue);
          } else if (sProperty === "DipAfter") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "DipAfter", sNewValue);
          } else if (sProperty === "TempBefore") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "TempBefore", sNewValue);
          } else if (sProperty === "TempAfter") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "TempAfter", sNewValue);
          } else if (sProperty === "QtyObsBefore") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "QtyObsBefore", sNewValue);
          } else if (sProperty === "QtyObsAfter") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "QtyObsAfter", sNewValue);
          }
        }
        // this._PassValueToCalConvert(getObject, sIndex, sType)

      },
      formateDecimal: function (sVal) {
        var floatType = new sap.ui.model.type.Float({
          groupingEnabled: true,
          groupingSeparator: ",",
          minFractionDigits: 2
        });

        // var formattedValue = floatType.formatValue(sVal, "string");
        return 0;
      },

      convertObsBefore: async function (sLocation, sDensity, sTemp, sDip, sManual, sObsBefore) {

        if (sManual === true) {
          return customFormat.FormatCurrencyObs(sObsBefore);
        } else if (sManual === false) {

          var result = await this.convertObs(sLocation, sDensity, sTemp, sDip);
          if (typeof this.oBatchDialog !== "undefined") {
            var batchDialogModel = this.oBatchDialog.getModel();

            batchDialogModel.setProperty("/QtyObsBefore", result);
          }
          return customFormat.FormatCurrencyObs(result);
        }

      },
      convertObsAfter: async function (sLocation, sDensity, sTemp, sDip) {
        var result = await this.convertObs(sLocation, sDensity, sTemp, sDip);

        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();

          batchDialogModel.setProperty("/QtyObsAfter", result);
        }
        return customFormat.FormatCurrencyObs(result);
      },

      convertEstimate: async function (sPOOrder, sDensity, sTemp, sReq) {
        var result = await new Promise((resolve, reject) => {
          var setPath =
            "/Estimate30Set(ProductionOrder='" +
            encodeURIComponent(sPOOrder) +
            "')";

          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {

              resolve(oData.QtyL30);
            },
            error: (oError) => {
              reject(0);
            },
          });
        });
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();

          batchDialogModel.setProperty("/EstimateQty", result);
        }
        return customFormat.FormatCurrency(result);
      },
      convertVolumnObs: async function (
        sLocation,
        sDensity,
        sObsBefore,
        sObsAfter,
        sIndex,
        sType
      ) {

        var result;
        if (parseFloat(sObsAfter) === 0) {
          result = parseFloat(sObsBefore);
        } else {
          result = parseFloat(sObsAfter) - parseFloat(sObsBefore);
        }

        if (result - Math.floor(result) >= 0.1) {
          result = Math.ceil(result);
        } else {
          result = Math.floor(result);
        }


        if (typeof this.oBatchDialog !== "undefined") {
          var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);

          // var batchDialogModel = this.oBatchDialog.getModel();
          // var getObj = batchDialogModel.getObject("/")
          callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", result);

          this._PassValueToCalConvert(getObject, sIndex, sType)
        }

        return customFormat.FormatCurrency(result);
      },

      convertObs: async function (sLocation, sDensity, sTemp, sDip) {
        try {

          var convertMM = parseInt(sDip) / 1000;

          var API = encodeURIComponent(0 + "m");
          var DenSity = encodeURIComponent(sDensity + "m");
          var Temp = encodeURIComponent(sTemp + "m");
          var DipTankLevel = encodeURIComponent(convertMM + "m");
          var getObs = new Promise((resolve, reject) => {
            var setPath =
              "/DipTankSet(StorageLocation='" +
              encodeURIComponent(sLocation) +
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

                resolve(oData.Volume30);
              },
              error: (oError) => {
                reject(0);
              },
            });
          });
          var result = await getObs;

          return result;
        } catch (oError) {
          return 0
        }

      },
      calculateConvert: async function (sDenLast, sDensity30, sConvertUnit, sParallelUoM, sQty, sActual, sParallelQty, sConvertQty, sCWM,
        sUnit,
        sMat,
        sPlant,
        sBatch,
        sLastBatch,
        sScreenType,
        sSelectUnit,
        sIndex,
        sType
      ) {

        var oModel = this.getView().getModel("GRBatch");
        var setUnitOut, setUnitIn, setQty, setBatch;

        let setDen = 0;

        if (sScreenType === "01" || sScreenType === "03") {
          setBatch = sBatch;
          if (sParallelUoM === sSelectUnit) {
            if (sCWM === true) {
              setUnitIn = sParallelUoM;
              setQty = sParallelQty;
              setUnitOut = sUnit;

            }
          } else if (sSelectUnit === sConvertUnit) {
            setUnitIn = sConvertUnit;
            setQty = sConvertQty;
            setUnitOut = sUnit;
          } else if (sUnit === sSelectUnit) {
            if (sCWM === true && sParallelUoM === "KG") {
              setUnitOut = sParallelUoM

            } else {
              setUnitOut = sConvertUnit
            }
            setQty = sQty;
            setUnitIn = sUnit;
          }

        } else if (sScreenType === "02") {
          setBatch = sLastBatch;
          if (sCWM === true && sParallelUoM === "KG") {
            setUnitOut = sParallelUoM
          } else {
            setUnitOut = sConvertUnit
          }
          setQty = sQty;
          //sUnit LOB
          setUnitIn = sUnit;


        }

        if (sLastBatch.length > 0) {
          setBatch = sLastBatch;
          console.log(sDenLast)
          setDen = sDenLast;

        }

        if (sCWM === true && parseFloat(setDen) === 0) {
          if (sPlant === "R002") {
            console.log(this._POModel.OrderType)
            if (this._POModel.OrderType === "DT01" || this._POModel.OrderType === "DT03" || this._POModel.OrderType === "BL01" || this._POModel.OrderType === "PC01") {
              let getDen = await this.findDensity(sMat, sPlant, sBatch);
              console.log(getDen)
              if (parseFloat(getDen) === 0) {
                let denSTD = await this.findDenStd(sMat);
                console.log(denSTD)
                setDen = denSTD;

              } else {
                setDen = getDen;


              }

              // this.findDensity(sProductCode, sPlant, setLastBatch)
            }

          }

        }

        if (setUnitOut) {

          var getOrderDetail = oModel.getProperty("/PO");
          var getDenGI = oModel.getProperty("/Den30ComponentGI");
          // var setDen = 0;
          var conVertUnit, setDV;
          //  setDen = 0;
          // var setDv = false;
          //&& this._PassDB.Unit === "L30"
          if (this._PassDB.BatchFlag === false) {

            setDV = true;
            conVertUnit = await callFunction.convertUom(
              this._oModel,
              sMat,
              sPlant,
              setBatch,
              setUnitIn,
              setUnitOut,
              parseFloat(setQty),
              parseFloat(setDen),
              true
            );

          } else if (this._PassDB.BatchFlag === true) {
            if (getOrderDetail.OrderType.startsWith("DP") && this._PassDB.Unit === "L30") {
              setDV = true;
              if (parseFloat(sDensity30) === 0) {
                setDen = getDenGI;

                conVertUnit = await callFunction.convertUom(
                  this._oModel,
                  sMat,
                  sPlant,
                  setBatch,
                  setUnitIn,
                  setUnitOut,
                  parseFloat(setQty),
                  parseFloat(setDen),
                  true
                );
                // setDen = getDenGI;
                // setDv = true;
              } else {
                conVertUnit = await callFunction.convertUom(
                  this._oModel,
                  sMat,
                  sPlant,
                  setBatch,
                  setUnitIn,
                  setUnitOut,
                  parseFloat(setQty),
                  parseFloat(setDen),
                  true
                );
              }

              // oModel.setProperty("/Den30ComponentGI",getMatDen30 )
            } else if (getOrderDetail.OrderType === "FL01" && getOrderDetail.Unit === "L30") {
              setDV = false;
              conVertUnit = await callFunction.convertUom(
                this._oModel,
                getOrderDetail.matCodeBom,
                getOrderDetail.PlantBom,
                getOrderDetail.BatchBom,
                setUnitIn,
                setUnitOut,
                parseFloat(setQty),
                parseFloat(setDen),
                false
              );
            } else {
              console.log(setDen)
              setDV = true;
              conVertUnit = await callFunction.convertUom(
                this._oModel,
                sMat,
                sPlant,
                setBatch,
                setUnitIn,
                setUnitOut,
                parseFloat(setQty),
                parseFloat(setDen),
                true
              );
            }
          }






        }
        if (typeof this.oBatchDialog !== "undefined" && typeof conVertUnit !== "undefined") {
          if (sScreenType === "01") {
            if (sCWM === true) {
              if (sParallelUoM === sSelectUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
                if (sParallelUoM === sConvertUnit) {
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", "0.000");
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "");
                } else {
                  var conVertQty = await callFunction.convertUom(
                    this._oModel,
                    sMat,
                    sPlant,
                    sBatch,
                    setUnitIn,
                    sConvertUnit,
                    parseFloat(setQty),
                    parseFloat(setDen),
                    setDV
                  );
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertQty);
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", sConvertUnit);

                }
              } else if (sConvertUnit === sSelectUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
                if (sConvertUnit === "KG") {
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", "0.000");
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "");
                } else if (sConvertUnit === sUnit) {
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", "0.000");
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "");
                } else {
                  var conVertQty = await callFunction.convertUom(
                    this._oModel,
                    sMat,
                    sPlant,
                    sBatch,
                    setUnitIn,
                    "KG",
                    parseFloat(setQty),
                    parseFloat(setDen),
                    setDV
                  );
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertQty);
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");
                }

              } else if (sUnit === sSelectUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertUnit);
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", setUnitOut);
                if (sConvertUnit === "KG") {
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", "0.000");
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "");
                } else if (sConvertUnit === sUnit) {
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", "0.000");
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "");
                } else {
                  var conVertQty = await callFunction.convertUom(
                    this._oModel,
                    sMat,
                    sPlant,
                    sBatch,
                    setUnitIn,
                    sConvertUnit,
                    parseFloat(setQty),
                    parseFloat(setDen),
                    setDV
                  );
                  if (conVertQty) {
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertQty);
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", sConvertUnit);
                  }

                }

              }
            } else if (sCWM === false) {
              if (sSelectUnit === sConvertUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Unit", setUnitOut);

              } else if (sUnit === sSelectUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertUnit);
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", setUnitOut);
              }
            }

          } else if (sScreenType === "02") {

            if (sCWM === true && setUnitOut === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertUnit);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", setUnitOut);
            } else {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertUnit);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", setUnitOut);
            }
          } else if (sScreenType === "03") {
            if (sCWM === true) {
              var conVertQty = await callFunction.convertUom(
                this._oModel,
                sMat,
                sPlant,
                setBatch,
                setUnitIn,
                "KG",
                parseFloat(setQty),
                parseFloat(setDen),
                setDV
              );
              console.log(conVertQty)
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertQty);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");

            }
          }


          if (this._PlantId === "R002") {
            console.log(conVertQty)
            if (sCWM === true && parseFloat(conVertQty) === 0) {
              let getDenBatch = await this.findDenStd(this._PCId);
              var conVertQtyZero = await callFunction.convertUom(
                this._oModel,
                sMat,
                sPlant,
                setBatch,
                setUnitIn,
                "KG",
                parseFloat(setQty),
                parseFloat(getDenBatch),
                setDV
              );

              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertQtyZero);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");

            }
            // if(this._POModel.OrderType === "DT03" && sCWM === true){
            //   callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", sQty);
            //   callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");

            // }else if(this._POModel.OrderType === "DT01" && sCWM === true){
            //   var oModel = this.getView().getModel("GRBatch");
            //   var productCodeList = oModel.getProperty("/ProductCodeList");
            //   let matType = productCodeList.find(obj => obj.ProductCode === this._PCId);
            //   if(matType && matType.MatType === "ZC1"){
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", sQty);
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");

            //   }else if(matType && matType.MatType === "ZG1"){
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", sQty);
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");
            //   }
            // }
          }




        }
        return conVertUnit;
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

      onValueHelpFraction: function (oEvent) {

        var sInputValue = oEvent.getSource().getValue();
        this._FractionDialog.then(function (oDialog) {
          // oDialog.getBinding("items").filter(oFilter);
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

        } else if (oDailogName == "Fraction") {
          oFilter.push(new Filter("Fraction", FilterOperator.Contains, sValue))
        }
        MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(MaterialFilter, true);
      },
      _getUpdateStruture: async function (sDailogName, sSetType, sSetPath, sGetObj, sSelected) {
        var oModel = this.getView().getModel("GRBatch");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var getModel = callFunction.getDataModel(this.oBatchDialog, sSetType, sSetPath);
        if (sDailogName === "Fraction") {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "RefItem", sSelected.Fraction);
        } else {
          if (sDailogName === "Code") {
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Material", sSelected.ProductCode);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MRPController", sSelected.MRPController);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ProdnSup", sSelected.ProdnSup);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MatGrp", sSelected.MatGrp);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "CWM", sSelected.CWM);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Unit", sSelected.Unit);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SelectUnit", sSelected.Unit);


          } else if (sDailogName === "Stroage") {
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Location", sSelected.StorageLocation);
          } else if (sDailogName == "BatchMCH1") {

            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Batch", sSelected.Batch);

          }
          console.log(sGetObj)
          if (sGetObj.ScreenType === "02" || sGetObj.ScreenType === "03") {


            var lastBatch = await this.findLastBatch(sGetObj.Order, sGetObj.Material, sGetObj.Plant, sGetObj.Location);
            console.log(lastBatch)
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "LastBatch", lastBatch.Batch);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "DensityLast", lastBatch.Density);


          }

          var getDen30 = await this.Density30(sGetObj.Material, sGetObj.Plant, sGetObj.Batch);
          if (getDen30) {
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Density30", getDen30);
            this._PassValueToCalConvert(getModel, sSetPath, sSetType);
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
      onChangeFraction: function (oEvent, sType, sIndex) {
        var oInput = oEvent.getSource();
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
          oInput.setValue(getInputValue);
        }
        callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "RefItem", getInputValue);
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
        var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
        callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Location", getInputValue);
        this._getUpdateStruture(" ", sType, sIndex, getObject, {});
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
        var oModel = this.getView().getModel("GRBatch");
        var BatchList = oModel.getProperty("/BatchHelpMCH1");
        var filteredBatchLists = BatchList.find(
          (product) => product.Batch === getInputValue
        );
        if (filteredBatchLists) {
          this._getUpdateStruture("BatchMCH1", sType, sIndex, getObject, filteredBatchLists);
        } else {
          if (getInputValue) {
            this._getUpdateStruture("BatchMCH1", sType, sIndex, getObject, { Batch: getInputValue });

          }

        }
        this._PassValueToCalConvert(getObject, sIndex, sType);
      },
      _handleEdit: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableGRBatch = this.getView().byId("tableGRBatch");
        tableGRBatch.setMode("MultiSelect");
        // var GRBatchPage = this.getView().byId("GRBatch"),
        //   footerState = GRBatchPage.getShowFooter() ? false : true;
        // GRBatchPage.setShowFooter(footerState);
      },
      _handleDelete: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableGRBatch = this.getView().byId("tableGRBatch");
        tableGRBatch.setMode("Delete");

      },
      onDelete: async function (oEvent) {
        var oModel = this.getView().getModel("GRBatch");
        var getNotis = oModel.getProperty("/messageNoti");
        var getDelete = oEvent.getParameters("listItem").listItem;
        var getObject = getDelete.getBindingContext("GRBatch").getObject();
        var tempModel = this._TempModel;

        var that = this;
        if (getObject.temp === true) {
          getObject = getObject;

        } else {
          const BatchStatus = await that.getBatchStatus(getObject.ScreenType, getObject.ItemNo, false);
          if (BatchStatus.results.length > 0) {
            getObject = BatchStatus.results[0];
          }
        }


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
                copieObject.Density30 = copieObject.Density30.toString();
                copieObject.DensityLast = copieObject.DensityLast.toString();
                copieObject.Actual = copieObject.Actual.toString();
                copieObject.MeterAfter = copieObject.MeterAfter.toString();
                copieObject.MeterBefore = copieObject.MeterBefore.toString();
                copieObject.NetQty = copieObject.NetQty.toString();
                copieObject.PartFull = copieObject.PartFull.toString();
                copieObject.Qty = copieObject.Qty.toString();
                copieObject.VolumeObs = copieObject.VolumeObs.toString();
                copieObject.ParallelQty = copieObject.ParallelQty.toString();
                if (typeof copieObject.ConvertQty === 'undefined') {
                  copieObject.ConvertQty = "0.000";
                }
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
        this._reFetchOrder("Refresh");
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
        var getList = this.getView().byId("tableGRBatch");
         await this.onSelectionChange(getList);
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
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("GRBatch");
          var oSelectedObject = oContext.getObject();

          var copieObject = {
            ...oSelectedObject,
          };
          copieObject.PostingDate = customFormat.DateFormat(PostDate);
          copieObject.Density = copieObject.Density.toString();
          copieObject.DensityLast = copieObject.DensityLast.toString();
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
          copieObject.QtyObsBefore = copieObject.QtyObsBefore.toString();
          copieObject.QtyObsAfter = copieObject.QtyObsAfter.toString();
          copieObject.VolBefore = copieObject.VolBefore.toString();
          copieObject.VolAfter = copieObject.VolAfter.toString();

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
                    // copieObject["DeleteFlag"] = true;
                    // delete copieObject.ItemSet;
                    // delete copieObject.__metadata;
                    // if (copieObject["DeleteFlag"] === true) {
                    //   upDateList.push(copieObject);
                    // }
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
                } else {
                  // upDateList.push(that.doMessageboxAction(copieObject, oSelectedObject));

                  if (copieObject.CWM === true) {
                    if (copieObject.ParallelUoM && parseFloat(copieObject.ParallelQty) === 0) {

                      // if (copieObject.Batch === "N/A") {
                      //   upDateList.push(copieObject);
                      // } else {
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
                      // }

                    } else if (parseFloat(copieObject.Qty) === 0) {
                      if (copieObject.ScreenType === "02") {


                        if (parseFloat(copieObject.DipBefore) > parseFloat(copieObject.DipAfter)) {
                          oMessage = {
                            title: "รายการ: " + copieObject.ItemNo,
                            subtitle: "",
                            type: MessageType.Error,
                            message:
                              "DipBefore ต้องน้อยกว่า DipAfter",
                            description:
                              "DipBefore ต้องน้อยกว่า DipAfter",
                          };
                          getNotis.push(oMessage);
                        } else {
                          upDateList.push(copieObject);

                        }


                        // upDateList.push(copieObject);
                      } else {
                        oMessage = {
                          title: "รายการ: " + copieObject.ItemNo,
                          subtitle: "",
                          type: MessageType.Error,
                          message:
                            "โปรดระบุ Entry Qty",
                          description:
                            "โปรดระบุ Entry Qty",
                        };
                        getNotis.push(oMessage);
                      }
                    } else {
                      if (copieObject.ScreenType === "02") {


                        if (parseFloat(copieObject.DipBefore) > parseFloat(copieObject.DipAfter)) {
                          oMessage = {
                            title: "รายการ: " + copieObject.ItemNo,
                            subtitle: "",
                            type: MessageType.Error,
                            message:
                              "DipBefore ต้องไม่มากกว่า DipAfter",
                            description:
                              "DipBefore ต้องไม่มากกว่า DipAfter",
                          };
                          getNotis.push(oMessage);
                        } else {
                          upDateList.push(copieObject);

                        }


                        // upDateList.push(copieObject);
                      } else {
                        upDateList.push(copieObject);
                      }
                      // upDateList.push(copieObject);
                    }
                  } else {
                    if (parseFloat(copieObject.Qty) === 0) {
                      if (copieObject.ScreenType === "02") {

                        if (parseFloat(copieObject.DipBefore) > parseFloat(copieObject.DipAfter)) {
                          oMessage = {
                            title: "รายการ: " + copieObject.ItemNo,
                            subtitle: "",
                            type: MessageType.Error,
                            message:
                              "DipBefore ต้องไม่มากกว่า DipAfter",
                            description:
                              "DipBefore ต้องไม่มากกว่า DipAfter",
                          };
                          getNotis.push(oMessage);
                        } else {
                          upDateList.push(copieObject);

                        }

                      } else {
                        oMessage = {
                          title: "รายการ: " + copieObject.ItemNo,
                          subtitle: "",
                          type: MessageType.Error,
                          message:
                            "โปรดระบุ Entry Qty",
                          description:
                            "โปรดระบุ Entry Qty",
                        };
                        getNotis.push(oMessage);
                      }
                    } else {
                      if (copieObject.ScreenType === "02") {

                        if (parseFloat(copieObject.DipBefore) > parseFloat(copieObject.DipAfter)) {
                          oMessage = {
                            title: "รายการ: " + copieObject.ItemNo,
                            subtitle: "",
                            type: MessageType.Error,
                            message:
                              "DipBefore ต้องไม่มากกว่า DipAfter",
                            description:
                              "DipBefore ต้องไม่มากกว่า DipAfter",
                          };
                          getNotis.push(oMessage);
                        } else {
                          upDateList.push(copieObject);

                        }

                      } else {
                        upDateList.push(copieObject);

                      }
                    }

                    // if(copieObject.ScreenType === "02" ){
                    //   upDateList.push(copieObject);
                    // }else{
                    //   oMessage = {
                    //     title: "รายการ: " + copieObject.ItemNo,
                    //     subtitle: "",
                    //     type: MessageType.Error,
                    //     message:
                    //       "โปรดระบุ Entry Qty",
                    //     description:
                    //       "โปรดระบุ Entry Qty",
                    //   };
                    //   getNotis.push(oMessage);
                    // }
                    // upDateList.push(copieObject);
                  }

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
            else {
              that._handleRefresh(oModel);
            }
          })
          .catch(function (err) { });

      },
      doMessageboxAction: function (item, oSelectedObject) {
        var oModel = this.getView().getModel("GRBatch");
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
                  // delete item.temp;
                  // delete item.default;
                  // delete item.EditState;
                  // if (oSelectedObject.temp === true) {
                  //   const indexTemp = ComponentTemp.findIndex(
                  //     (item) => item.ItemNo === oSelectedObject.ItemNo
                  //   );
                  //   ComponentTemp.splice(indexTemp, 1);
                  //   that._UpdateTemp(ComponentTemp);
                  // }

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
