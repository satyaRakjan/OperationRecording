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
    "sap/ui/core/format/NumberFormat",
    "zppe0021/baseController/formatValue",
    "zppe0021/baseController/baseController",
    "sap/m/MessageToast",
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
    NumberFormat,
    customFormat,
    callFunction,
    MessageToast
  ) {
    "use strict";
    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);


    return BaseController.extend("zppe0021.controller.GI.GIBatch", {
      formatter: customFormat,
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          PO: "",
          GI: "",
          PoModel: "",
          planMeter: "",
          planMeterUnit: "",
          withDrawMeter: "",
          planMassFlow: "",
          planMassFlowUnit: "",
          planGR: "",
          planDamage: "",
          ComponentList: [],
          ComponentTemp: [],
          ComponentBom: "",
          ProductCodeList: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
          unitList: [],
          ReasonMovement: []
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
          oDialog.setEscapeHandler(function (o) {
            o.reject();
            var oDialogModel = new JSONModel({
              Material: "",
              listItem: [],
            });
            oDialog.setModel(oDialogModel, "dialog");
            oDialog.close()
          }.bind(this));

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
        this._Combine = oEvent.getParameter("arguments").Combine;

        this._PassDB = oLocalStorage.get("ObjModel");
        this._ListPO = oLocalStorage.get("ListPOModel");
        this._TempModel = oLocalStorage.get("TempModel").GI;
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");


        console.log(this._PassDB.MRPController)
        if (this._Combine !== " " && this._PassDB.MRPController.startsWith("I")) {
          this._currentPO = oEvent.getParameter("arguments").Combine;
        } else if (this._Combine !== " " && this._PassDB.MRPController.startsWith("F")) {
          this._currentPO = oEvent.getParameter("arguments").Combine;
        } else if (this._Combine !== " " && this._PassDB.MRPController === "R09") {
          this._currentPO = oEvent.getParameter("arguments").Combine;
        } else {
          this._currentPO = oEvent.getParameter("arguments").PO;
        }




        this._reFetchOrder("Init");

        this._onClearMsg();

        // this._refreshView("Init");
      },
      getDefaultQty: async function (sComponetGI, sType, sUnit) {
        // Package
        // Blend
        var oFilter = [
          new Filter("ProductionOrder", "EQ", this._currentPO),
          new Filter("TransType", "EQ", "02"),
          // new Filter("ProductCode", "EQ", this._ListPO.ProductCode),

        ];
        const oModel = this.getView().getModel("GIBatch");
        const ComponentList = oModel.getProperty("/ComponentList");

        let GRComponent, DamageComponent, GIWithdra = 0, GRWithdra = 0, DamageWithdra = 0, SumWithdra = 0, DefaultQty = 0, RequirementQty = 0, GRPlan = 0, result = 0;
        RequirementQty = parseFloat(sComponetGI.RequirementQty);
        RequirementQty = await this.convertUom(
          sComponetGI.ProductCode,
          sComponetGI.Plant,
          "",
          sComponetGI.Unit,
          sUnit,
          parseFloat(RequirementQty),
          parseFloat(0),
          parseFloat(0),
        );
        RequirementQty = parseFloat(RequirementQty);

        GIWithdra = parseFloat(sComponetGI.WithdrawalQty);
        GIWithdra = await this.convertUom(
          sComponetGI.ProductCode,
          sComponetGI.Plant,
          "",
          sComponetGI.Unit,
          sUnit,
          parseFloat(GIWithdra),
          parseFloat(0),
          parseFloat(0),
        );
        GIWithdra = parseFloat(GIWithdra);

        const ComponentListGR = await this.fetchOdata("ComponentListGRSet", oFilter);

        const foundGRComponet = ComponentListGR.results.find(item => item.ProductCode === this._ListPO.ProductCode && parseFloat(item.RequirementQty) > 0);

        if (sType === "Package") {

          if (foundGRComponet) {
            GRComponent = foundGRComponet;
            GRPlan = parseFloat(GRComponent.RequirementQty);

            if (parseFloat(GRComponent.WithdrawalQty) > 0) {

              GRWithdra = parseFloat(GRComponent.WithdrawalQty);
            }
          }
          // console.log((RequirementQty / GRPlan) * GRWithdra)
          // console.log( Math.round((RequirementQty / GRPlan) * GRWithdra))
          oModel.setProperty("/planGR", Math.round((RequirementQty / GRPlan) * GRWithdra));
          // result = Math.round((RequirementQty / GRPlan) * GRWithdra);
          result = (RequirementQty / GRPlan) * GRWithdra;
          let sumQty = ComponentList.filter(item => item.temp === true && item.ScreenType === "04").reduce((total, item) => parseFloat(total) + (parseFloat(item.Qty) || 0), 0);
          sumQty = await this.convertUom(
            sComponetGI.ProductCode,
            sComponetGI.Plant,
            "",
            sComponetGI.Unit,
            sUnit,
            parseFloat(sumQty),
            parseFloat(0),
            parseFloat(0),
          );
          SumWithdra = GIWithdra + parseFloat(sumQty);


          const ComponentListDamage = await this.fetchOdata("ComponentListDamageSet", [
            new Filter("ProductionOrder", "EQ", this._currentPO),
            new Filter("ProductCode", "EQ", this._PCId),
          ]);


          if (ComponentListDamage.results.length > 0) {
            DamageComponent = ComponentListDamage.results[0];

            DamageWithdra = parseFloat(DamageComponent.WithdrawalQty);
            // DamageWithdra = Math.round(DamageWithdra);
          }
          console.log(DamageWithdra)
          oModel.setProperty("/planDamage", DamageWithdra);
          result = result - parseFloat(SumWithdra) + parseFloat(DamageWithdra);
          result = Math.round(result);
        } else if (sType === "Blend") {
          if (foundGRComponet) {
            GRComponent = foundGRComponet;
            GRPlan = parseFloat(GRComponent.RequirementQty);
            if (parseFloat(GRComponent.WithdrawalQty) > 0) {

              GRWithdra = parseFloat(GRComponent.WithdrawalQty);
            }
          }
          // Math.round((RequirementQty / GRPlan) * GRWithdra)
          oModel.setProperty("/planGR", (RequirementQty / GRPlan) * GRWithdra);
          //  result = Math.round((RequirementQty / GRPlan) * GRWithdra);
          result = (RequirementQty / GRPlan) * GRWithdra;
          SumWithdra = GIWithdra;
          // console.log(ComponentListGR)
          let slopQty = 0;
          let PartFullGR = 0;

          const foundGRBlen = ComponentListGR.results.find(item => item.ProductCode === this._PCId);

          const foundGRSlop = ComponentListGR.results.find(item => item.ProductCode.startsWith("J"));
          if (foundGRSlop) {
            if (foundGRSlop.Unit === "L30") {
              slopQty = parseFloat(foundGRSlop.WithdrawalQty);

            } else {
              const oFilterSlop = [
                new Filter("Order", "EQ", foundGRSlop.ProductionOrder),
                new Filter("TransType", "EQ", "02"),
                new Filter("Material", "EQ", foundGRSlop.ProductCode),
              ];
              const GRSlopList = await this.fetchOdata("ZPPE002LogSet", oFilterSlop);
              // const foundGRSlopList = GRSlopList.results.find(item => item.ConvertUnit === "L30" && item.DeleteFlag === false && item.CancelConfirm === false);
              const sumGRSlopQty = GRSlopList.results.filter(item => item.ConvertUnit === "L30" && item.DeleteFlag === false && item.CancelConfirm === false).reduce((total, item) => parseFloat(total) + (parseFloat(item.ConvertQty) || 0), 0);
              slopQty = sumGRSlopQty;


            }

            if (foundGRBlen) {
              const oFilterGR = [
                new Filter("Order", "EQ", this._currentPO),
                new Filter("TransType", "EQ", "02"),
                new Filter("Material", "EQ", foundGRBlen.ProductCode),
              ];

              const GRBatchList = await this.fetchOdata("ZPPE002LogSet", oFilterGR);
              const sumQtyGR = GRBatchList.results.filter(item => item.DeleteFlag === false && item.CancelConfirm === false).reduce((total, item) => parseFloat(total) + (parseFloat(item.Qty) || 0), 0);

              PartFullGR = sumQtyGR;
            }
            oModel.setProperty("/planDamage", parseFloat(PartFullGR) + parseFloat(slopQty));
            result = result + parseFloat(PartFullGR) + parseFloat(slopQty) - parseFloat(SumWithdra);

          } else {
            if (foundGRBlen) {
              const oFilterGR = [
                new Filter("Order", "EQ", this._currentPO),
                new Filter("TransType", "EQ", "02"),
                new Filter("Material", "EQ", foundGRBlen.ProductCode),
              ];

              const GRBatchList = await this.fetchOdata("ZPPE002LogSet", oFilterGR);
              const sumQtyGR = GRBatchList.results.filter(item => item.DeleteFlag === false && item.CancelConfirm === false).reduce((total, item) => parseFloat(total) + (parseFloat(item.Qty) || 0), 0);
              PartFullGR = sumQtyGR;

              result = result + parseFloat(PartFullGR) - parseFloat(SumWithdra);

            } else {

              result = result - parseFloat(SumWithdra);
            }


          }



        }


        // return Number.isNaN(result) ? "0.000" : result;
        console.log(result)
        result = Number(result);

        return Number.isNaN(result)
          ? "0.000"
          // : result < 0
          //   ? 0
          : result;


      },
      _reFetchOrder: async function (sType) {
        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/PoModel", this._ListPO);
        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ];

        if (this._Combine !== " ") {
          setFilter.push(new Filter("ProductionOrder", "EQ", this._Combine))
        }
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
                var curentOrderObject = getData.find(item => item.ProductionOrder === that._currentPO);
                var OriginObject = getData.find(item => item.ProductionOrder === that._POId);
                if (curentOrderObject) {
                  // that._PassDB = curentOrderObject;
                }
                if (OriginObject) {
                  oModel.setProperty("/PoModel", OriginObject);
                }

              }
              that._refreshView(sType);

            }.bind(this)
          )
          .catch(function (oError) {

            that._refreshView(sType);
            console.error(oError);
          });



        // this._refreshView(sType);
      },
      _refreshView: async function (sType) {
        this._checkFilling = false;
        if (this._PassDB.MRPController.startsWith("I") && this._ListPO.OrderType === "FL01") {
          this._checkDA = false;
        } else if (this._PassDB.MRPController.startsWith("R") && this._ListPO.OrderType === "FL01") {
          this._checkDA = false;
        } else if (this._PassDB.MRPController.startsWith("S") && this._ListPO.OrderType === "FL01") {
          this._checkDA = false;
        } else {
          this._checkDA = true;
        }
        this.haveReqQty = parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;

        this.getTable = this.getView().byId("tableGIBatch");
        this.getTable.setBusy(true);
        this.BtnAdd = this.getView().byId("AddBatchBtn");
        this.BtnAdd.setBusy(true);

        var oModel = this.getView().getModel("GIBatch");
        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);
        oModel.setProperty("/PO", this._currentPO);
        // oModel.setProperty("/PoModel", this._ListPO);



        // 4,000.825 qty
        // RB00283-00000  mat
        // T102  sloc
        // B24B05001  batch
        // 0.8610 den



        // this._PassDB.MRPController  === "R02";
        var selectMrp = GIForm.findFormName(this._PassDB.MRPController)[0];
        let setDefault = "04";
        var getSelectedIcontab = this.getView().byId("ScreenType");
        if (sType === "Init") {
          if (this._PlantId === "R002") {
            getSelectedIcontab.setSelectedKey("04");
            setDefault = "04";
          } else {
            if (selectMrp) {
              getSelectedIcontab.setSelectedKey(selectMrp.default);
              setDefault = selectMrp.default;
            }
          }
        }


        this._parts = this._PCId.split("-");
        let oFilter = [
          new Filter("Order", "EQ", this._currentPO),
          new Filter("TransType", "EQ", "01"),
          new Filter("Material", "EQ", this._PCId),
          new Filter("OrderItem", "EQ", this._PassDB.OrderItem),
          // new Filter("ScreenType", "EQ", "03"),

          // new Filter("ItemNo", "EQ", "00001"),

        ];
        let filterHelpBatch = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
          new Filter("URStock", "NE", "0.000"),
          new Filter("ProductCode", "StartsWith", this._parts[0]),
        ];
        let filterComponent = [
          new Filter("ProductionOrder", "EQ", this._POId),
          new Filter("OrderItem", "EQ", this._PassDB.OrderItem),
          new Filter("ProductCode", "EQ", this._PCId)
        ];

        let filterMapPerson = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("Person", "EQ", this._ListPO.Responsible),
          new Filter("TransType", "EQ", "01"),
        ];
        // console.log(this._ListPO.GETSLOC)





        var getComponent = await this.fetchOdata("ComponentListReserSet", filterComponent);
        var that = this;

        await this.setPlanBiding(oModel);
        if (getComponent) {
          if (getComponent.results) {
            var oDataCopie = getComponent.results;
            var foundObject = oDataCopie.find(obj => obj.RequirementQty === this._PassDB.RequirementQty && obj.Unit === this._PassDB.Unit);
            if (foundObject) {
              oModel.setProperty("/GI", foundObject);
              that._PassDB = foundObject;

            } else {
              oModel.setProperty("/GI", that._PassDB)
              //  if(that._ListPO.OrderType === "FL01" || that._ListPO.OrderType === "RW01"){
              //    that.getDefaultQty(that._PassDB);
              //  }
            }


          }
        } else {
          oModel.setProperty("/GI", that._PassDB)
        }




        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterHelpBatch);

        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "StartsWith", this._parts[0]),
        ]);
        var getStorageList = this.fetchOdata("BatchHelpSet", filterHelpBatch);

        var getStockList = this.fetchOdata("StockHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
        ]);

        var getUnit = this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", this._PCId),
        ]);

        var getReason = this.fetchOdata("GetReasonMvtSet", [
          new Filter("TransType", "EQ", "01"),
        ]);

        var setMapPersonHelp = await this.fetchOdata("MapPersonLocationSet", filterMapPerson);

        // const filtersMapSloc = setMapPersonHelp.results.map(item => {
        //   return item.StorageLocation;
        // });


        var setSlocHelp;
        if (this._PassDB.BatchFlag === true) {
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
          setMapPersonHelp
        ];



        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        Promise.all(oDataPromises)
          .then(async function (results) {
            //Sloc
            const slocMap = results[5].results;
            const sLocDB = results[0].results;
            const batchDB = results[1].results;


            let setLocDB, setBatchDB;
            console.log(that._ListPO)
            if (that._ListPO.GetSloc === true) {
              const referenceSet = new Set(slocMap.map(item => item.StorageLocation));
              const filteredResults = sLocDB.filter(item =>
                referenceSet.has(item.StorageLocation)
              );

              const filteredBatch = batchDB.filter(item =>
                referenceSet.has(item.StorageLocation)
              );
              setLocDB = filteredResults;
              setBatchDB = filteredBatch;
            } else {
              setBatchDB = batchDB;
              setLocDB = sLocDB;
            }

            oModel.setProperty("/StorageList", setLocDB);
            var TableFilterStroage = Fragment.byId(
              that.createId("filterStroage"),
              "StorageLocationDialog"
            );
            TableFilterStroage.setModel(oModel);

            //Batch


            oModel.setProperty("/BatchHelpList", [...setBatchDB]);

            var TableFilterBatch = Fragment.byId(
              that.createId("filterBatch"),
              "BatchNoDialog"
            );
            TableFilterBatch.setModel(oModel);
            //ProduCode
            const ProductCodeDB = results[2].results;
            const chekSplitPC = that._PCId.split("-").length;
            var setPODB = [];
            if (chekSplitPC === 2) {
              setPODB = ProductCodeDB.filter(item => (item.ProductCode.match(/-/g) || []).length === 1);

            } else if (chekSplitPC === 3) {
              // setPODB = ProductCodeDB.filter(item => (item.ProductCode.match(/-/g) || []).length === 2);


              let foundPart = ProductCodeDB.filter((product, index, array) => {
                // product.ProductCode.split("-");
                const [firstPart, , lastPart] = product.ProductCode.split("-");
                ;
                return array.some((otherProduct, otherIndex) => {
                  const [otherFirstPart, , otherLastPart] = that._PCId.split("-");
                  return otherIndex !== index && firstPart === otherFirstPart && lastPart === otherLastPart;
                });

              });
              if (foundPart && foundPart.length > 0) {
                setPODB = foundPart.filter(item => (item.ProductCode.match(/-/g) || []).length === 2);

              }


              // ProductCodeDB.push()

            }

            const isPcidInResult = setPODB.some(product => product.ProductCode === that._PCId);

            // Step 3: If not already in the array, push it
            if (!isPcidInResult) {
              const productToAdd = ProductCodeDB.find(product => product.ProductCode === that._PCId);
              if (productToAdd) {
                setPODB.push(productToAdd);
              }
            }
            oModel.setProperty("/ProductCodeList", [...setPODB]);

            var TableFilterProduct = Fragment.byId(
              that.createId("ProductCode"),
              "ProductCodeDialog"
            );

            TableFilterProduct.setModel(oModel);

            //Unit
            const oDataUnit = results[3].results;
            // var setDefaultUnit = [{ UoM: "", UoMText: "" }];
            const uniqueArray = that.removeDuplicateObjects(oDataUnit);
            // var merageArr = setDefaultUnit.concat(oDataUnit);

            // uniqueArray.push(noSelcetObject);
            oModel.setProperty("/unitList", uniqueArray);

            ///getData
            const oDataDB = results[4].results;
            console.log(oDataDB)
            that.getTable.setBusy(false);
            var defaultBatch;
            if (that.haveReqQty === true && that._PassDB.Batch !== "") {
              var getBatch = [...oDataDB].filter(function (obj) {
                return (
                  obj.DeleteFlag === false && obj.Batch === that._PassDB.Batch
                );
              });
              if (getBatch.length > 0) {

              } else {
                defaultBatch = await that._getNewStructure(false, that._PCId);
                defaultBatch["Batch"] = that._PassDB.Batch;
                // var DefualtMrp = GIForm.findFormName(that._PassDB.MRPController)[0].default;
                if (selectMrp) {
                  defaultBatch["ScreenType"] = setDefault;
                }
                defaultBatch = await that.upDateDefaultBatch(oModel, defaultBatch);



              }
            }
            var Order = that._currentPO,
              Material = that._PCId,
              filterTemp = ComponentTemp.filter(function (component) {
                return (
                  component.Order === Order && component.Material === Material && component.OrderItem === that._PassDB.OrderItem
                );
              });
            var addTempToDataCopie = [...oDataDB].concat([...filterTemp]);
            if (defaultBatch) {
              var checkBatchDefault = addTempToDataCopie.find((obj) => obj.Batch === that._PassDB.Batch && obj.DeleteFlag === false)
              if (checkBatchDefault) {

              } else {
                addTempToDataCopie.push(defaultBatch)

              }
            }
            oModel.setProperty("/ComponentList", addTempToDataCopie);
            if (sType === "Init") {
              if (selectMrp) {

                that._setBidingForm(getSelectedIcontab.getSelectedKey());
                that.BtnAdd.setBusy(false);
              }
            } else {
              that._setBidingForm(getSelectedIcontab.getSelectedKey());
              that.BtnAdd.setBusy(false);
            }
          })
          .catch(function (error) {
            // MessageBox.error(error);
            console.error(error);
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
            // alert(oError)
            // MessageBox.error(oError);
            console.error(oError);
          });
      },

      getBatchStatus: async function (sScreenType, sItemNo, sType) {
        const oFilter = [
          new Filter("Order", "EQ", this._currentPO),
          new Filter("TransType", "EQ", "01"),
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
      setPlanBiding: async function (sModel) {





        // if (this._PassDB.MRPController === "R02") {
        const prefix = { ...this._PassDB }.ProductCode.substring(0, 7);
        var oFilter = [new Filter("ProductionOrder", "EQ", this._currentPO)];
        var componentGI = await this.fetchOdata("ComponentListReserSet", oFilter);
        // var componentGI = oLocalStorage.get("ComponentGI");
        // && parseFloat(val.RequirementQty) > 0
        var getWitdraw = componentGI.results.filter(val => val.ProductCode.substring(0, 7) === prefix);
        console.log(getWitdraw)
        var summedResult = getWitdraw.reduce((acc, item) => {
          if (this.haveReqQty === true) {
            if (this._PassDB.OrderItem === item.OrderItem) {
              acc.RequirementQty += parseFloat(item.RequirementQty);
              acc.WithdrawalQty += parseFloat(item.WithdrawalQty);
            }

            if (parseFloat(this._PassDB.RequirementQt) === "0.000") {
              acc.RequirementQty += parseFloat(item.RequirementQty);
              acc.WithdrawalQty += parseFloat(item.WithdrawalQty);
            }
          } else {
            acc.RequirementQty += parseFloat(item.RequirementQty);
            acc.WithdrawalQty += parseFloat(item.WithdrawalQty);
          }



          return acc;
        }, { RequirementQty: 0, WithdrawalQty: 0 });
        if (getWitdraw) {

          sModel.setProperty("/ComponentBom", summedResult);

        }

        sModel.refresh(true);

        // }



      },
      upDateDefaultBatch: async function (oModel, sObj) {
        var BatchHelps = oModel.getProperty("/BatchHelpList");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        // that._PCId
        var filterBatchHelps = BatchHelps.find((batch) => batch.Batch === sObj.Batch && batch.ProductCode === this._PCId);
        sObj.Default = true;
        if (filterBatchHelps) {
          sObj.Material = filterBatchHelps.ProductCode;
          sObj.Location = filterBatchHelps.StorageLocation;
          sObj.SupplierBatch = filterBatchHelps.SupplierBatch;
          var filteredProducts = productCodeList.find((product) => product.ProductCode === filterBatchHelps.ProductCode);

          if (filteredProducts) {
            // sObj.MRPController = filteredProducts.MRPController;
            // sObj.ProdnSup = filteredProducts.ProdnSup;
            // sObj.MatGrp = filteredProducts.MatGrp;
            // sObj.CWM = filteredProducts.CWM;
            // sObj.Unit = filteredProducts.Unit;
            // sObj.BaseUnit = filteredProducts.Unit;
            // sObj.SelectUnit = filteredProducts.Unit;
            if (filteredProducts.CWM === true && filterBatchHelps.UoMParallel === "KG") {
              sObj.ParallelUoM = filterBatchHelps.UoMParallel;
              sObj.ConvertUnit = "";
            } else {
              sObj.ParallelUoM = "";
              if (filteredProducts.Unit === filterBatchHelps.UoMParallel) {
                sObj.ConvertUnit = "";
              } else {
                sObj.ConvertUnit = filterBatchHelps.UoMParallel;
              }
            }
          }
          sObj.OnHand = filterBatchHelps.URStock;
          if (sObj.ScreenType === "03") {

            var setSize = await this.findSize(filterBatchHelps.ProductCode);
            // var getDen = await this.findDensity(sObj);
            sObj.Size = setSize;
            // sObj.Density = getDen;
          }
          if (sObj.ScreenType === "01") {
            var getDen = await this.findDensity(sObj);
            sObj.Density = getDen;
            sObj.DL = "D/L";

          }

          var getDen30 = await this.Density30(sObj.Material, sObj.Plant, sObj.Batch);
          sObj.Density30 = getDen30;
          // Density30: "0.000",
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
              console.error(oError);
              reject({ results: [] });
            },
          });
        });
      },
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msgList = [];
        // var copieArray = [...oVal.ItemSet];
        // 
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

        // delete copieObject.temp;
        // delete copieObject.default;
        // delete copieObject.EditState;
        // if (oSelectedObject.temp === true) {
        //   const indexTemp = ComponentTemp.findIndex(
        //     (item) => item.ItemNo === oSelectedObject.ItemNo
        //   );
        //   ComponentTemp.splice(indexTemp, 1);
        //   that._UpdateTemp(ComponentTemp);
        // }

        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {

              oData.ItemSet.results.forEach((item, index) => {
                var message = {
                  title: "รายการ: " + item.ItemNo,
                  subtitle: "",
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description: "รายการ: " + item.ItemNo + " " + msg + "สำเร็จ",
                  // temp: copieArray[index].temp,
                  key: item.Order + item.OrderItem + item.Material + item.ItemNo
                };

                msgList.push(message);
              });
              resolve(msgList);
            },
            error: (oError) => {
              console.error(oError);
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

      onSelectionChange: async function (oEvent) {
        let oTable;
        if (oEvent.getSource && oEvent.getSource()) {
          oTable = oEvent.getSource();
        } else {
          oTable = oEvent;
        }
        var aSelectedItems = oTable.getSelectedItems();
        let getObject, BatchStatus;
        let that = this;

        aSelectedItems.forEach(async function (oSelectedItem) {
          var oContext = oSelectedItem.getBindingContext("GIBatch");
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
        });


      },
      _onItemPress: async function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GIBatch");

        //  this._checkFilling = false;
        if (oCell.getProperty("ScreenType") === "04") {
          if (this._ListPO.OrderType === "FL01" || this._ListPO.OrderType === "RW01") {
            //F*
            if (this._PassDB.MRPController === "P01" || this._PassDB.MRPController === "S01" || this._PassDB.MRPController.startsWith("F")) {
              await this.getDefaultQty(this._PassDB, "Package", oCell.getProperty("SelectUnit"));
              this._checkFilling = true;
            } else if (this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("R")) {
              await this.getDefaultQty(this._PassDB, "Blend", oCell.getProperty("SelectUnit"));
              this._checkFilling = true;

            }
          }
        }

        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        var setTitle = "";
        if (oCell.getProperty("ScreenType") === "03") {
          setTitle = "ItemNo: " + oCell.getProperty("ItemNo") + "    " + "ถังที่: " + oCell.getProperty("DRNo")
        } else {
          setTitle = "ItemNo:" + oCell.getProperty("ItemNo")
        }

        // var getApprove = oCell.getProperty("GI");
        // var getCanncel = oCell.getProperty("GI_CANCEL"); 
        let getObject = oCell.getObject();
        if (getObject.temp === true) {
          getObject = getObject;

        } else {
          const BatchStatus = await this.getBatchStatus(getObject.ScreenType, getObject.ItemNo, false);
          if (BatchStatus.results.length > 0) {
            getObject = BatchStatus.results[0];
          }
        }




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
              oDialog.setTitle(setTitle);
              oDialog.open();
            }.bind(this)
          );
        }
      },

      _onCancelBatchchange: function (sEvent) {
        var oModel = this.getView().getModel("GIBatch");
        oModel.refresh(true);
        this.oBatchDialog.getModel().setProperty("/", {});
        this.oBatchDialog.close();
        // this.oBatchDialog.destroy();
      },

      _onSaveBatchchange: function (event) {
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        this._checkValidate(batchForm, "Edit", false);
      },
      _FormElement: function (SForm, sIndex1, sIndex2, sIndex3) {
        var feildElement = SForm.getAggregation("formContainers")
        [sIndex1].getAggregation("formElements")
        [sIndex2].getAggregation("fields")[sIndex3];
        return feildElement;
      },

      _getNewStructure: async function (sModel, sMat) {
        var oModel = this.getView().getModel("GIBatch");
        // var productCodeList = oModel.getProperty("/ProductCodeList");
        var getListItem = oModel.getProperty("/ComponentList");
        var UnitList = oModel.getProperty("/unitList");
        // var filteredProducts = productCodeList.find(
        //   (product) =>
        //     product.ProductCode === sMat
        // );

        var setMatGrp, setProdnSup, setUnitCon, setUnitUoM, setUnitConvert, setDQty = "0.000", setDL = "";
        // if (filteredProducts) {
        //   setMatGrp = filteredProducts.MatGrp
        //   setProdnSup = filteredProducts.ProdnSup
        // } else {
        //   setMatGrp = "";
        //   setProdnSup = "";
        // }
        if (this._detectScreenType() === "01") {
          setDL = "D/L";


        }
        if (this._detectScreenType() === "04") {
          if (this._ListPO.OrderType === "FL01" || this._ListPO.OrderType === "RW01") {
            //F*
            console.log(this._PassDB.MRPController)
            if (this._PassDB.MRPController === "P01" || this._PassDB.MRPController === "S01" || this._PassDB.MRPController.startsWith("F")) {
              setDQty = await this.getDefaultQty(this._PassDB, "Package", this._PassDB.BaseUnit);
              this._checkFilling = true;
            } else if (this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("R")) {
              setDQty = await this.getDefaultQty(this._PassDB, "Blend", this._PassDB.BaseUnit);
              this._checkFilling = true;

            }
          }
        }


        var getConvertList = UnitList.find((obj) => obj.UoM !== this._PassDB.BaseUnit);
        var setParallelUoM = "";
        var setConvertUnit = "";

        if (this._PassDB.CWM === true) {
          setParallelUoM = "KG";
          if (getConvertList && this._detectScreenType() === "04") {
            var getConvertListUniq = UnitList.find((obj) => obj.UoM !== this._PassDB.BaseUnit && obj.UoM !== "KG");
            if (getConvertListUniq) {
              setConvertUnit = getConvertListUniq.UoM
            } else {
              setConvertUnit = getConvertList.UoM
            }
          }
        } else {
          if (this._detectScreenType() === "03" && this._PassDB.BaseUnit === "KG") {
            setConvertUnit = this._PassDB.BaseUnit;
          } else {
            if (getConvertList) {
              setConvertUnit = getConvertList.UoM
            }
          }

        }


        var newBatch = {
          Actual: "0.000",
          BOM: this.haveReqQty,
          Batch: "",
          SupplierBatch: "",
          DeleteFlag: false,
          Density: "0.000",
          Density30: "0.000",
          DocDate: this._PassDB.RequirementDate.replace(/-/g, ""),
          GI: false,
          GI_CANCEL: false,
          GainLoss: "0.000",
          ItemNo: this.generateRunningItemNo(sModel, getListItem),
          ItemText: "",
          Location: "",
          MRPController: this._PassDB.MRPController,
          Material: sMat,
          MeterAfter: 0,
          MeterBefore: 0,
          NetQty: "0.000",
          Order: this._currentPO,
          PartFull: "0.000",
          Plant: this._PlantId,
          PostingDate: "00000000",
          Qty: setDQty,
          OnHand: "0",
          Size: "0.000",
          Temperature: "0.00",
          TransType: "01",
          BaseUnit: this._PassDB.BaseUnit,
          Unit: this._PassDB.BaseUnit,
          OrderType: this._ListPO.OrderType,
          ProdnSup: this._PassDB.ProdnSup,
          MatGrp: this._PassDB.MatGrp,
          ScreenType: this._detectScreenType(),
          ReqQty: this._PassDB.RequirementQty,
          WithdrawQty: "0.000",
          EmptyTank: false,
          FullTank: false,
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
          ConvertUnit: setConvertUnit,
          VolumeObs: "0.000",
          ParallelQty: "0.000",
          ParallelUoM: setParallelUoM,
          CancelConfirm: false,
          SortString: this._PassDB.SortString,
          OrderItem: this._PassDB.OrderItem,
          ReasonMvt: "",
          ReasonMvtDesc: "",
          SamplingQty: "0.000",
          SamplingUnit: "",
          LossQty: "0.000",
          LossUnit: "",
          CWM: this._PassDB.CWM,
          QtyObsBefore: "0.0000",
          QtyObsAfter: "0.0000",
          SelectUnit: this._PassDB.BaseUnit,
          UseQty: "0.000",
          // PlanQty: "0.000",
          RefItem: "",
          DRNo: "",
          RemainStock: "0.000",
          RemainStockParrallel: "0.000",
          BatchFlag: this._PassDB.BatchFlag,
          temp: true,
        };

        return newBatch;
      },
      _onAddBatch: async function (oEvent) {
        //  this._PassValueToCalConvert(getObj, 0, "addNew")

        var newBatch = await this._getNewStructure(false, this._PCId);

        if (this._detectScreenType() === "04") {
          if (this._ListPO.OrderType === "FL01" || this._ListPO.OrderType === "RW01") {
            //F*

            if (this._PassDB.MRPController === "P01" || this._PassDB.MRPController === "S01" || this._PassDB.MRPController.startsWith("F")) {
              this._PassValueToCalConvert(newBatch, 0, "addNew");
            } else if (this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("R")) {

              this._PassValueToCalConvert(newBatch, 0, "addNew");
            }
          }
        }

        if (this._detectScreenType() === "01") {
          var getDen = await this.findDensity(newBatch);

          if (getDen) {
            newBatch.Density = 1;
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Density", getDen);
          }
        }
        var getDen30 = await this.Density30(newBatch.Material, newBatch.Plant, newBatch.Batch);

        if (getDen30) {
          newBatch.Density30 = getDen30;
          // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Density30", getDen30);
        }


        var setSize;
        if (this._detectScreenType() === "03") {
          setSize = await this.findSize(newBatch.Material);
          newBatch.UseQty = 1;
        } else {
          setSize = "0.000";
        }

        if (setSize) {
          newBatch.Size = setSize
          var batchForm = Fragment.byId(
            this.createId("addBatchDialog"),
            "addBatchForm"
          );

          // if (this._detectScreenType() === "04") {
          //   if (this._ListPO.OrderType === "FL01" || this._ListPO.OrderType === "RW01") {
          //     //F*
          //     if (this._PassDB.MRPController === "P01" || this._PassDB.MRPController === "S01" || this._PassDB.MRPController.startsWith("F")) {
          //       this._checkFilling = true;
          //     } else if (this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("R")) {
          //       this._checkFilling = true;

          //     }
          //   }
          // }
          console.log(this._checkFilling)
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
        }


      },
      _onAddMany: function (oEvent) {
        var oModel = this.getView().getModel("GIBatch");
        var getListItem = oModel.getProperty("/ComponentList");
        var getMat = this.oBatchDialog.getModel().getProperty("/Material");
        var getObj = this.oBatchDialog.getModel().getProperty("/");
        getObj["RefItem"] = getObj.ItemNo + "|" + getObj.Material;
        getObj["DRNo"] = this.generateRunningDRNo(oModel, false);

        // callFunction.upDateModel(this.oBatchDialog, "addNew", 0, "RefItem", getObj.ItemNo + "|" + getObj.Material)
        var setlistItem = [];
        setlistItem.push(getObj);
        this.oBatchDialog.close();
        var oDialogModel = new JSONModel({
          Material: getMat,
          listItem: setlistItem,

        });
        // this.oBatchDialog.getModel("dialog").setProperty("/Material", "");
        // this.oBatchDialog.getModel("dialog").setProperty("/listItem", []);
        this._addManyBatchDialog.then(
          async function (oDialog) {

            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel, "dialog");
            oDialog.open();
            var getDialogModel = oDialog.getModel("dialog");
            var batchModel = getDialogModel.getContext("/listItem").getObject();
            // var newBatch = this._getNewStructure(batchModel, getMat);


            this._UpdateTable(
              getDialogModel.getProperty("/listItem").length - 1,
              getObj
            );

            // DRNo

          }.bind(this)
        );
      },
      _AddMoreInOut: async function (oEvent) {
        var oModel = this.getView().getModel("GIBatch");
        var getListItem = oModel.getProperty("/ComponentList");
        this._addManyBatchDialog.then(
          async function (oDialog) {
            this.oBatchDialog = oDialog;
            var getDialogModel = oDialog.getModel("dialog");
            var batchModel = getDialogModel.getContext("/listItem").getObject();

            var newBatch = await this._getNewStructure(
              batchModel,
              getDialogModel.getProperty("/Material")
            );
            var parentObj = getDialogModel.getProperty("/listItem")[0];
            if (this._detectScreenType() === "03") {
              newBatch.DRNo = this.generateRunningDRNo(oModel, getDialogModel.getProperty("/listItem"));
              newBatch.BaseUnit = parentObj.BaseUnit;
              newBatch.MRPController = parentObj.MRPController;
              newBatch.ProdnSup = parentObj.ProdnSup;
              newBatch.MatGrp = parentObj.MatGrp;
              newBatch.Unit = parentObj.Unit;
              newBatch.SelectUnit = parentObj.SelectUnit;
              newBatch.RefItem = parentObj.RefItem;
              newBatch.UseQty = 1;
              var setSize = await this.findSize(newBatch.Material);
              newBatch.Size = setSize



            }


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
        var batchList = Fragment.byId(
          this.createId("addManyBatchDialog"),
          "ListDialog"
        );

        var getFormat = this._setFormatAddManyForm(
          sObj,
          "addMany",
          sIndex
        );

        var setHeader = parseInt(sIndex) + 1;
        var setPanel = new sap.m.Panel({
          expandable: true,
          expanded: true,
          // headerText: "ถังที่ " + setHeader,
          headerToolbar: new sap.m.Toolbar({
            content: [
              new sap.m.Text({ text: "ถังที่ " + sObj.DRNo }),
              new sap.m.ToolbarSpacer(),
              new sap.ndc.BarcodeScannerButton({
                scanSuccess: this.onScanSuccess.bind(this),
                scanFail: this.onScanError.bind(this),
                dialogTitle: "QR CODE Scanner",
                tooltip: "Scan"
              })
            ]
          })
        });
        var responsiveGridLayout = new sap.ui.layout.form.ResponsiveGridLayout({
          labelSpanXL: 3,
          labelSpanL: 3,
          labelSpanM: 3,
          labelSpanS: 12,
          adjustLabelSpan: true,
          emptySpanXL: 4,
          emptySpanL: 4,
          emptySpanM: 4,
          emptySpanS: 0,
          columnsXL: 1,
          columnsL: 1,
          columnsM: 1,
          singleContainerFullSize: true,
        });


        var batchForm = new sap.ui.layout.form.Form({
          layout: responsiveGridLayout,
        });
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
        setPanel.addContent(batchForm);

        var iIndex = sIndex;

        batchList.getItems()[iIndex].addContent(setPanel);
        batchList.getModel("dialog").updateBindings(true);

        var getArray = batchList.getModel("dialog").getProperty("/listItem")
        var that = this;
        // Object.entries(getArray).forEach(([key, val], index) => {
        //   var getContent = batchList.getItems()[index].getContent()[0].getContent()[0];
        //   
        //   var empty = that._FormElement(getContent, 2, 2, 0);
        //   
        //   if (index + 1 === getArray.length) {
        //     empty.setEnabled(true);
        //   } else {
        //     empty.setEnabled(false);
        //   }
        // })



      },
      DeleteDialog: function (oEvent) {
        var oList = oEvent.getSource(),
          oItem = oEvent.getParameter("listItem"),
          sPath = oItem.getBindingContext("dialog").getPath();
        var index = sPath.replace(/[^0-9\\.]+/g, "");

        this._addManyBatchDialog.then(
          function (oDialog) {
            var getDialogModel = oDialog
              .getModel("dialog")
              .getProperty("/listItem");
            if (index > 0) {

              getDialogModel.splice(index, 1);
            }

            oDialog.getModel("dialog").refresh(true);
          }.bind(this)
        );
      },
      _onAddNewManyBatch: function (oEvent) {
        var AddbatchForm = Fragment.byId(
          this.createId("addManyBatchDialog"),
          "ListDialog"
        );
        this._checkValidate(AddbatchForm, "Many", false);
      },
      _onAddNewBatch: function (oEvent) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );
        this._checkValidate(AddbatchForm, "New", false);
      },
      _detectScreenType: function () {
        var result = "";
        var getSelectKey = this.getView().byId("ScreenType").getSelectedKey();
        result = getSelectKey;

        return result;
      },
      _checkValidate: async function (sForm, sType, notCheckUnder) {
        var addBatchModel, BatchObj, getContent, UpdateIndex;

        var oModel = this.getView().getModel("GIBatch");
        var BatchHelpList = oModel.getProperty("/BatchHelpList");
        var MatList = oModel.getProperty("/ProductCodeList");
        var StroageList = oModel.getProperty("/StorageList");


        if (sType === "Many") {
          addBatchModel = this.oBatchDialog.getModel("dialog");
          BatchObj = addBatchModel.getProperty("/listItem");

        } else {
          addBatchModel = this.oBatchDialog.getModel();
          // this._PassValueToCalConvert(addBatchModel.getObject("/"),0,sType);
          BatchObj = [addBatchModel.getObject("/")];
        }
        var detectScreen = this._detectScreenType();

        var checkValidate = [];
        var checkTolerance = [];
        let checkSlocPackge = true;
        // var upDateAll = [];
        Object.entries(BatchObj).forEach(async ([key, val], index) => {
          val.MeterBefore = parseFloat(val.MeterBefore);
          val.MeterAfter = parseFloat(val.MeterAfter);
          val.Temperature = parseFloat(val.Temperature);
          val.Qty = parseFloat(val.Qty);
          if (sType === "Many") {
            getContent = sForm
              .getItems()
            [index].getContent()[0]
              .getContent()[0];

            UpdateIndex = index;
          } else {
            getContent = sForm;
            UpdateIndex = 0;
          }
          var Material = this._FormElement(getContent, 0, 0, 0);
          var StroageLocation = this._FormElement(getContent, 0, 1, 0);
          var BatchNo = this._FormElement(getContent, 0, 2, 0);
          var meTerBefore, meTerAfter, Temperature, Qty;
          var checkBatch, checkMat, checkLocation;

          checkMat = MatList.find(obj => obj.ProductCode === val.Material);
          checkLocation = StroageList.find(obj => obj.StorageLocation === val.Location);
          checkBatch = BatchHelpList.find(obj => obj.Batch === val.Batch);

          // 
          if (checkMat) {
            Material.setValueState("None");
            checkValidate.push(true);
          } else {
            if (val.Material !== "") {
              Material.setValueState("Error");
              Material.setValueStateText("ไม่มี Material. นี้ในรายการ");
              checkValidate.push(false);
            }

          }
          if (this._PassDB.BatchFlag === true) {
            if (val.Batch !== "") {
              if (checkBatch) {
                BatchNo.setValueState("None");
                checkValidate.push(true);
              } else {
                BatchNo.setValueState("Error");
                BatchNo.setValueStateText("ไม่มี Batch No. นี้ในรายการ");
                checkValidate.push(false);
              }

            } else {
              // BatchNo.setValueState("Error");
              // BatchNo.setValueStateText("โปรดระบุ Batch No.");
              // checkValidate.push(false);
            }
          }



          if (val.Location !== "") {
            if (checkLocation) {
              StroageLocation.setValueState("None");
              checkValidate.push(true);
            } else {
              if (val.Material.startsWith("P") || val.Material.startsWith("Q") || val.Material.startsWith("U")) {
                // StroageLocation.setValueState("Error");
                // StroageLocation.setValueStateText("โปรดระบุ Sloc");
                checkSlocPackge = false;
                // checkValidate.push(false);
              } else {
                StroageLocation.setValueState("Error");
                StroageLocation.setValueStateText("ไม่มี Location. นี้ในรายการ");
                checkValidate.push(false);
              }

            }

          } else {

            //แก้ให้ สามารถส่งได้ถึงแม้จะไม่กรอก sloc แต่ต้อขึ้น warning เตือน
            if (val.Material.startsWith("P") || val.Material.startsWith("Q") || val.Material.startsWith("U")) {
              // StroageLocation.setValueState("Error");
              // StroageLocation.setValueStateText("โปรดระบุ Sloc");
              checkSlocPackge = false;
              // checkValidate.push(false);
            }
          }

          if (detectScreen == "01") {
            meTerBefore = this._FormElement(getContent, 1, 2, 0);
            meTerAfter = this._FormElement(getContent, 1, 3, 0);
            Temperature = this._FormElement(getContent, 0, 6, 0);

            // meTerBefore
            if (val.MeterAfter <= val.MeterBefore) {
              meTerBefore.setValueState("Error");
              meTerBefore.setValueStateText(
                "Before Used  ต้องน้อยกว่า After Used "
              );
              // checkValidate.push(false);
            } else {
              meTerBefore.setValueState("None");
              // checkValidate.push(true);
            }

            if (val.MeterAfter <= val.MeterBefore) {
              meTerAfter.setValueState("Error");
              meTerAfter.setValueStateText(
                "After Used  ต้องมากว่า Before Used "
              );
              // checkValidate.push(false);
            } else {
              meTerAfter.setValueState("None");
              // checkValidate.push(true);
            }

            if (isNaN(meTerBefore.Qty) || meTerBefore.Qty === 0) {
              meTerBefore.setValueState("Error");
              meTerBefore.setValueStateText(
                "โปรดระบุ Before Used"
              );

              checkValidate.push(true);
            } else {
              meTerBefore.setValueState("None");
              checkValidate.push(false);
            }

            if (isNaN(val.Temperature) || val.Temperature === 0) {
              Temperature.setValueState("Error");
              Temperature.setValueStateText("โปรดระบุ Temp Observe");
              checkValidate.push(false);
            } else {
              Temperature.setValueState("None");
              checkValidate.push(true);
            }
            meTerBefore.onChange();
            meTerAfter.onChange();
            Temperature.onChange();
          } else if (detectScreen === "02" || detectScreen === "03") {
            if (detectScreen === "03") {
              meTerBefore = this._FormElement(getContent, 1, 1, 0);
              meTerAfter = this._FormElement(getContent, 1, 2, 0);
              Qty = this._FormElement(getContent, 0, 7, 0);
              var PartFull = this._FormElement(getContent, 2, 0, 0);

              if (parseFloat(val.PartFull) < 0 && val.EmptyTank === false) {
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

              if (val.EmptyTank === true) {
                var checkUnder = this._setStatusText(val.EmptyTank, val.Actual, val.NetQty);
                if (checkUnder === "Under" || checkUnder === "Over") {
                  var numberTank = index + 1;
                  checkTolerance.push({ text: checkUnder, check: true, ItemNo: "ถังที่ " + numberTank });
                  // checkValidate.push(false);


                } else {
                  // checkTolerance.push({ text: checkUnder, check: false });
                }


              }


              // _setStatusText: function (sEmty, sActual, sNetQty) {
            } else if (detectScreen === "02") {
              meTerBefore = this._FormElement(getContent, 0, 8, 0);
              meTerAfter = this._FormElement(getContent, 0, 9, 0);
            }

            if (isNaN(val.MeterBefore) || val.MeterBefore === 0) {
              meTerBefore.setValueState("Error");
              meTerBefore.setValueStateText("โปรดระบุ Before Used ");
              // checkValidate.push(false);
            } else {
              // if (detectScreen === "02" && val.MeterBefore >= val.MeterAfter) {
              //   meTerBefore.setValueState("Error");
              //   meTerBefore.setValueStateText(
              //     "Before Used ต้องน้อยกว่า  After Used"
              //   );
              //   checkValidate.push(false);
              // }  
              if (
                detectScreen === "03" &&
                val.MeterBefore <= val.MeterAfter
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
            if (isNaN(val.MeterAfter) || val.MeterAfter === 0) {
              meTerAfter.setValueState("Error");
              meTerAfter.setValueStateText("โปรดระบุ After Used ");
            } else {
              if (detectScreen === "02") {
                if (parseInt(val.MeterAfter) === 0 && parseInt(val.MeterBefore) === 0) {

                } else if (parseFloat(val.MeterAfter) <= parseFloat(val.MeterBefore)) {
                  meTerAfter.setValueState("Error");
                  meTerAfter.setValueStateText(
                    "After Used ต้องมากกว่า Before Used "
                  );
                  checkValidate.push(false);
                }

              } else if (detectScreen === "03") {
                if (parseInt(val.MeterAfter) === 0 && parseInt(val.MeterBefore) === 0) {

                } else if (parseFloat(val.MeterBefore) <= parseFloat(val.MeterAfter)) {
                  meTerAfter.setValueState("Error");
                  meTerAfter.setValueStateText(
                    "After Used ต้องน้อยกว่า Before Used "
                  );
                  checkValidate.push(false);
                }

              } else {
                meTerAfter.setValueState("None");
                checkValidate.push(true);
              }
            }
            meTerBefore.onChange();
            meTerAfter.onChange();
            Qty.onChange();

          } else if (detectScreen === "04") {
            let setIndexQty = 13;
            if (this._checkFilling === true) {
              setIndexQty = 16;
            } else {
              setIndexQty = 13;
            }
            // this._checkFilling 
            Qty = this._FormElement(getContent, 0, setIndexQty, 0);

            Qty.onChange();
            if (isNaN(val.Qty) || parseFloat(val.Qty) === 0) {
              Qty.setEnabled(true);
              Qty.setValueState("Error");
              Qty.setValueStateText("โปรดระบุ Entry Qty");
              checkValidate.push(false);
            } else {
              if (parseFloat(val.Qty) < 0) {
                Qty.setValueState("Error");
                Qty.setValueStateText("Entry Qty ติดลบไม่ได้");
                checkValidate.push(false);
              } else {
                Qty.setValueState("None");
                Qty.setEnabled(false);
                checkValidate.push(true);
              }

            }



          }
        });

        var that = this;

        var Tolerance = checkTolerance.find(obj => obj.check === true);
        console.log(Tolerance);
        // checkSlocPackge
        if (Tolerance) {

          let formatText = "<ul>";
          checkTolerance.forEach(item => {
            formatText += `<li>${item.ItemNo} : ${item.text}</li>`;
          });
          formatText += "</ul>";
          MessageBox.warning("Percent Tolerance", {
            actions: ["Add", MessageBox.Action.CANCEL],
            emphasizedAction: "Add",
            details: formatText,
            onClose: function (sAction) {
              if (sAction === "Add") {
                that._createBatch(checkValidate, BatchObj, oModel, sType);

              } else {
              }
            }
          });
        } else {
          if (checkSlocPackge === false) {
            MessageBox.warning("ยืนยันที่จะส่งรายการนี้โดยไม่ระบุ Sloc หรือไม่", {
              actions: ["Add", MessageBox.Action.CANCEL],
              emphasizedAction: "Add",
              // details: "ยืนยันที่จะส่งรายการนี้โดยไม่ระบุ Sloc หรือไม่",
              onClose: function (sAction) {
                if (sAction === "Add") {
                  that._createBatch(checkValidate, BatchObj, oModel, sType);

                } else {
                }
              }
            });

          } else {
            that._createBatch(checkValidate, BatchObj, oModel, sType);
          }
        }


      },
      _createBatch: function (sCheckValidate, sBatchObj, sOModel, sType) {
        // this._PassValueToCalConvert(addBatchModel.getObject("/"),0,sType);
        var ComponentList = sOModel.getProperty("/ComponentList");
        var ComponentTemp = sOModel.getProperty("/ComponentTemp");
        var allTrue = sCheckValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          this.oBatchDialog.setBusy(true);

          if (sType === "Edit") {
            Object.entries(sBatchObj).forEach(async ([key, val], index) => {
              await this._TimeOutToCalConvert(val, index, sType);

              var getObjectUpdate = callFunction.getDataModel(this.oBatchDialog, sType, index);
              getObjectUpdate.EditState = true;

              var getPath = this.oBatchDialog.getModel("Path");
              // sBatchObj[0]["EditState"] = true;
              // sOModel.setProperty(getPath, sBatchObj[0]);

              sOModel.setProperty(getPath, getObjectUpdate);
              if (sBatchObj[0].Default && sBatchObj[0].Default === true) {
                delete sBatchObj[0].Default;
                this._TempModel.push(sBatchObj[0])
                this._UpdateTemp(this._TempModel);
              }

              this.oBatchDialog.setBusy(false);
              this.oBatchDialog.close();
              sOModel.refresh(true);

            });

          } else if (sType === "New" || sType === "Many") {
            // this.oBatchDialog.setBusy(false);
            if (sBatchObj[0].Material === this._PassDB.ProductCode) {
              Object.entries(sBatchObj).forEach(async ([key, val], index) => {
                await this._TimeOutToCalConvert(val, index, sType);

                var getObjectUpdate = callFunction.getDataModel(this.oBatchDialog, sType, index);

                // ComponentTemp.push(val);

                ComponentList.push(getObjectUpdate);
                this._TempModel.push(getObjectUpdate);
                sOModel.refresh(true);
                this._UpdateTemp(this._TempModel);

                // this.oBatchDialog.setBusy(false);
                if (index + 1 === sBatchObj.length) {
                  this.oBatchDialog.setBusy(false);
                  if (sType === "Many") {
                    this._onCancelAddMany();
                  } else {
                    this._onCancelAdd();
                    // this.oBatchDialog.close();
                  }

                } else {
                  // this.oBatchDialog.setBusy(false);
                  // if (sType === "Many") {
                  //   this._onCancelAddMany();
                  // } else {
                  //   this.oBatchDialog.close();
                  // }
                }
              });



            } else {
              Object.entries(sBatchObj).forEach(async ([key, val], index) => {
                await this._TimeOutToCalConvert(val, index, sType);
                var getObjectUpdate = callFunction.getDataModel(this.oBatchDialog, sType, index);

                getObjectUpdate.BOM = false;
                getObjectUpdate.ReqQty = "0.000";
                getObjectUpdate.OrderItem = "0000";
                ComponentList.push(getObjectUpdate);
                // ComponentTemp.push(val);
                this._TempModel.push(getObjectUpdate)
                sOModel.refresh(true);
                this._UpdateTemp(this._TempModel);
                // this.oBatchDialog.setBusy(false);

                if (index + 1 === sBatchObj.length) {
                  this.oBatchDialog.setBusy(false);
                  // sOModel.refresh(true);
                  // this._UpdateTemp(this._TempModel);
                  if (sType === "Many") {
                    this._onCancelAddMany();
                  } else {
                    this._onCancelAdd();
                    // this.oBatchDialog.close();
                  }
                  this.navToBom(sBatchObj);

                } else {
                  // this.oBatchDialog.setBusy(false);
                  // if (sType === "Many") {
                  //   this._onCancelAddMany();
                  // } else {
                  //   this.oBatchDialog.close();
                  // }
                  // this.navToBom(sBatchObj);
                }

              });


              // if (sType === "Many") {
              //   this._onCancelAddMany();
              // } else {
              //   this.oBatchDialog.close();
              // }

              // this.oBatchDialog.close();


            }
          }
        }
      },

      navToBom: function (sObj) {
        var oModel = this.getView().getModel("GIBatch");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var filteredProducts = productCodeList.find(
          (product) => product.ProductCode === sObj[0].Material
        );
        var setUnit = filteredProducts.Unit
        if (filteredProducts.CWM === true) {
          setUnit = "KG"
          // var getUnit = oModel.getProperty("/unitList");
          // 
        } else {
          setUnit = filteredProducts.Unit
        }

        var newComponent = {
          OrderItem: "0000",
          ProductionOrder: this._currentPO,
          ProductCode: filteredProducts.ProductCode,
          ProductName: filteredProducts.ProductDesc,
          CWM: filteredProducts.CWM,
          RequirementQty: "0.000",
          WithdrawalQty: "0.000",
          BaseUnit: filteredProducts.Unit,
          Unit: setUnit,
          RequirementDate: this._PassDB.RequirementDate,
          Plant: filteredProducts.Plant,
          MRPController: filteredProducts.MRPController,
          GI: false,
          BatchFlag: filteredProducts.BatchFlag,
          SortString: this._PassDB.SortString,
          temp: true,
        };

        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ObjModel", newComponent);

        this.oRouter.navTo("RouteGIBatch", {
          Plant: this._PlantId,
          PO: this._currentPO,
          Combine: this._Combine,
          PC: sObj[0].Material,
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
          Damage: tempModel.Damage,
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
        this.oBatchDialog.getModel().setProperty("/", {});
        // this.oBatchDialog.getModel("dialog").setProperty("/listItem", []);
        this.oBatchDialog.close();
      },

      _onCancelAddMany: function (event) {
        this.oBatchDialog.getModel("dialog").setProperty("/Material", "");
        this.oBatchDialog.getModel("dialog").setProperty("/listItem", []);
        this.oBatchDialog.close();
      },
      generateRunningItemNo: function (sModel, sType) {
        var highestItemNo = 0;
        var oModel = this.getView().getModel("GIBatch");
        var getListItem = oModel.getProperty("/ComponentList");
        var listItem = getListItem;
        if (sModel === false) {
        } else {
          var addList = sModel;
          listItem = listItem.concat(addList);
        }

        listItem.forEach(function (obj) {
          var itemNo = parseInt(obj.ItemNo, 10);
          if (!isNaN(itemNo) && itemNo > highestItemNo) {
            highestItemNo = itemNo;
          }
        });
        var runningItemNo = (highestItemNo + 1).toString().padStart(5, "0");
        return runningItemNo;
      },
      generateRunningDRNo: function (sModel, sMany) {
        var highestDRNo = 0;
        var oModel = this.getView().getModel("GIBatch");
        var getListItem = oModel.getProperty("/ComponentList");
        var listItem = getListItem;
        if (sModel === false) {
        } else {
          var addList = sModel;
          listItem = listItem.concat(addList);
        }
        if (sMany === false) {
          listItem.forEach(function (obj) {
            var DRNo = parseInt(obj.DRNo, 10);
            if (!isNaN(DRNo) && DRNo > highestDRNo) {
              highestDRNo = DRNo;
            }
          });

          var runningDRNo = (highestDRNo + 1).toString().padStart(5, "0");

          return runningDRNo;
        } else {

          sMany.forEach(function (obj) {
            var DRNo = parseInt(obj.DRNo);
            if (!isNaN(DRNo) && DRNo > highestDRNo) {
              highestDRNo = DRNo;
            }
          });

          var runningDRNo = (highestDRNo + 1).toString().padStart(5, "0");
          return runningDRNo;
        }

      },

      onSelectMRP: async function (oEvent) {
        var oModel = this.getView().getModel("GIBatch");
        var getMRP = oEvent.getParameters("key");

        this._setBidingForm(getMRP.selectedKey);
      },

      _setBidingForm: function (sMRP) {
        var oModel = this.getView().getModel("GIBatch");
        var OrderStatus = oModel.getProperty("/PoModel/OrderStatus");
        // var setTableType = OrderStatus !== 'TECO' ? "DetailAndActive" : "Inactive";
        var setTableType = (OrderStatus !== 'TECO' && OrderStatus !== 'CLSD') ? "DetailAndActive" : "Inactive";

        // value ===
        var oTable = this.getView().byId("tableGIBatch");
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
          path: "GIBatch>/ComponentList",
          template: new sap.m.ColumnListItem({
            type: setTableType,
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

        oBinding.filter(getFilter);
        oBinding.sort(oSorter);
      },
      createColumnTable: function (sType, sMRP) {
        var setVisibleDen = false;
        if (this._PassDB.MRPController.startsWith("J") || this._PassDB.MRPController.startsWith("R") || this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("F")) {
          setVisibleDen = true;
        }

        var MRPController = sMRP;
        var result = GIForm.findFormName(MRPController);
        var column = [];
        var row = [];
        var setColumn;
        var setRow;
        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([key, val]) => {
            if (val.visibleTable === true) {
              if (val.valueID === "ItemNo") {
                setColumn = new Column({
                  header: new Text({
                    text: val.label,
                  }),
                  importance: "High",
                  demandPopin: true,
                });
              } else if (val.valueID === "Density30" || val.valueID === "DenAir" || val.valueID === "Density") {
                setColumn = new Column({
                  header: new Text({
                    text: val.label,
                  }),
                  demandPopin: true,
                  popinDisplay: "Inline",
                  minScreenWidth: "Desktop",
                  visible: setVisibleDen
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

              var setUnit;
              setUnit = {
                path: "GIBatch>Unit",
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
                        minFractionDigits: 3,
                        maxFractionDigits: 3,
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
                        minFractionDigits: 3,
                        maxFractionDigits: 3,
                      },
                    },
                    unit: "L30",
                  });
                } else if (val.valueID === "RequirementQty") {
                  setRow = new sap.m.ObjectNumber({
                    number: { path: "GIBatch>/GI/RequirementQty" },
                    // this.formatNumberWithCommas(
                    //   this._PassDB.RequirementQty
                    // ),
                    unit: this._PassDB.Unit,
                  });
                } else if (val.valueID === "WithdrawalQty") {
                  setRow = new sap.m.ObjectNumber({
                    number: { path: "GIBatch>/GI/WithdrawalQty" },
                    unit: this._PassDB.Unit,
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
                        minFractionDigits: 3,
                        maxFractionDigits: 3,
                      },
                    },
                    unit: { path: setUnitNetQty },
                  });
                } else if (val.valueID === "Actual") {

                  setRow = new sap.m.ObjectNumber({
                    number: {
                      parts: [{ value: 'Actual' }, { path: 'GIBatch>Qty' }, { path: 'GIBatch>Actual' }, { path: 'GIBatch>ConvertQty' }, { path: 'GIBatch>ParallelQty' }, { path: 'GIBatch>CWM' }, { path: 'GIBatch>Unit' }
                        , { path: 'GIBatch>BaseUnit' }, { path: 'GIBatch>ConvertUnit' }, { path: 'GIBatch>ParallelUoM' }, { path: 'GIBatch>ScreenType' }, { value: 0 }, { value: 'view' }],
                      formatter: this.visibleConvert.bind(this),
                    },
                    unit: {
                      parts: [{ value: 'Actual' }, { path: 'GIBatch>ConvertUnit' }, { path: 'GIBatch>ParallelUoM' }, { path: 'GIBatch>CWM' }, { path: 'GIBatch>ScreenType' }, { path: 'GIBatch>Unit' }, { path: 'GIBatch>BaseUnit' }],
                      formatter: this._setUnitUom.bind(this)
                    },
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

                  setRow = new sap.m.ObjectNumber({
                    number: {
                      parts: [{ value: 'ConvertQty' }, { path: 'GIBatch>Qty' }, { path: 'GIBatch>Actual' }, { path: 'GIBatch>ConvertQty' }, { path: 'GIBatch>ParallelQty' }, { path: 'GIBatch>CWM' }, { path: 'GIBatch>Unit' }
                        , { path: 'GIBatch>BaseUnit' }, { path: 'GIBatch>ConvertUnit' }, { path: 'GIBatch>ParallelUoM' }, { path: 'GIBatch>ScreenType' }, { value: 0 }, { value: 'view' }],
                      formatter: this.visibleConvert.bind(this),

                    },
                    unit: {
                      parts: [{ value: 'ConvertQty' }, { path: 'GIBatch>ConvertUnit' }, { path: 'GIBatch>ParallelUoM' }, { path: 'GIBatch>CWM' }, { path: 'GIBatch>ScreenType' }, { path: 'GIBatch>Unit' }, { path: 'GIBatch>BaseUnit' }],
                      formatter: this._setUnitUom.bind(this),
                    },
                  });
                } else if (val.valueID === "ParallelQty") {

                  setRow = new sap.m.ObjectNumber({
                    number: {
                      parts: [{ value: 'ParallelQty' }, { path: 'GIBatch>Qty' }, { path: 'GIBatch>Actual' }, { path: 'GIBatch>ConvertQty' }, { path: 'GIBatch>ParallelQty' }, { path: 'GIBatch>CWM' }, { path: 'GIBatch>Unit' }
                        , { path: 'GIBatch>BaseUnit' }, { path: 'GIBatch>ConvertUnit' }, { path: 'GIBatch>ParallelUoM' }, { path: 'GIBatch>ScreenType' }, { value: 0 }, { value: 'view' }],
                      formatter: this.visibleConvert.bind(this),

                    },
                    unit: {
                      parts: [{ value: 'ParallelQty' }, { path: 'GIBatch>ConvertUnit' }, { path: 'GIBatch>ParallelUoM' }, { path: 'GIBatch>CWM' }, { path: 'GIBatch>ScreenType' }, { path: 'GIBatch>Unit' }, { path: 'GIBatch>BaseUnit' }],
                      formatter: this._setUnitUom.bind(this),
                    },
                  });
                }

                else if (val.valueID === "Qty") {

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
                      path: "GIBatch>Unit",
                    },
                  });
                } else {
                  setRow = new sap.m.ObjectNumber({
                    number: {
                      path: "GIBatch>" + val.valueID,
                      type: "sap.ui.model.type.Float",
                      formatOptions: {
                        minFractionDigits: 2,
                        maxFractionDigits: 2,
                      },
                    },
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
                } else if (val.valueID === "Material") {
                  setRow = new sap.m.Text({
                    text: {
                      path: "GIBatch>" + val.valueID,
                      formatter: customFormat.FormatZeroMatCode
                    },
                  });
                }
                else if (val.valueID === "Density30") {
                  setRow = new sap.m.ObjectNumber({
                    number: {
                      path: "GIBatch>Density30",
                      type: "sap.ui.model.type.Float",
                      formatOptions: {
                        minFractionDigits: 2,
                        maxFractionDigits: 2,
                      },
                    },
                  });

                  // setRow = new sap.m.ObjectNumber({
                  //   number: {
                  //     parts: [
                  //       {
                  //         path: "GIBatch>Material",
                  //       },
                  //       {
                  //         path: "GIBatch>Plant",
                  //       },
                  //       {
                  //         path: "GIBatch>Batch",
                  //       },
                  //     ],
                  //     formatter: this.Density30.bind(this),

                  //   },
                  // });

                }
                else if (val.valueID === "DenAir") {
                  setRow = new sap.m.ObjectNumber({
                    number: {
                      parts: [
                        {
                          path: "GIBatch>Material",
                        },
                        {
                          path: "GIBatch>Plant",
                        },
                        {
                          path: "GIBatch>Batch",
                        },
                      ],
                      formatter: async function (sMat, sPlant, sBatch) {
                        var Density30 = await this.Density30(sMat, sPlant, sBatch);

                        if (Density30 && parseFloat(Density30) > 0) {
                          var calDen = parseFloat(Density30) - 0.0011
                          calDen = Number(calDen.toPrecision(5));
                          return calDen;
                        } else {
                          return 0
                        }

                      }.bind(this),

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
                } else if (val.valueID === "EmptyTank" || val.valueID === "FullTank") {
                  setRow = new sap.m.CheckBox({
                    selected: {
                      path: "GIBatch>" + val.valueID,
                    },
                    enabled: false,
                  });
                } else if (val.valueID === "ReasonMovent") {
                  setRow = new sap.m.ObjectStatus({
                    text: {
                      path: "GIBatch>ReasonMvt",
                      formatter: this.formateReasonDes.bind(this)
                    },
                  });
                } else if (val.valueID === "PostingDate") {
                  setRow = new sap.m.Text({
                    text: {
                      path: "GIBatch>" + val.valueID,
                      type: "sap.ui.model.odata.type.Date",
                      constraints: { displayFormat: "Date" },
                    },
                  });
                } else if (val.valueID === "SelectUnit") {

                } else {
                  setRow = new sap.m.Text({
                    text: {
                      path: "GIBatch>" + val.valueID,
                    },
                  });
                }
              }
            }



            if (setColumn) {
              column.push(setColumn);
            }
            if (setRow) {
              row.push(setRow);
            }
          });
        });
        column.push(
          new Column({
            header: new Text({
              text: "Cancel",
            }),
            // demandPopin: false,
            minScreenWidth: "Phone",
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
              path: "GIBatch>/PoModel/OrderStatus",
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

        var Material;
        if (this._detectScreenType() === "03" || this._detectScreenType() === "04") {
          Material = this._FormElement(AddbatchForm, 0, 0, 0);
          // Unit = this._FormElement(AddbatchForm, 0, 5, 1);
        }
        var btnState = Material.getEnabled() ? false : true;
        if (btnState == true) {
          getBtn.setText("Default");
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


      },
      visibleParallel: function (sType, sUnit, sCWM, sScreenType, sQty, sParallelQty, sConvertQty) {
        var result = "0.000";
        if (sType === "ConvertQty" && sScreenType === "04") {
          result = sConvertQty;
        } else if (sType === "ConvertQty" && sScreenType === "01") {
          result = sConvertQty;
        } else if (sType === "Actual" && sScreenType === "03") {
          result = sConvertQty;
        } else if (sType === "Actual" && sScreenType === "02") {
          result = sConvertQty;
        } else if (sType === "ConvertQty" && sScreenType === "03") {
          result = sQty;
        } else if (sType === "ConvertQty" && sScreenType === "02") {
          result = sQty;
        }
        return result
      },

      visibleCancel: function (sGI, GI_CANCEL, CancelConfirm) {
        if (sGI == true) {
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
      formateReasonDes: function (sReason) {
        var oModel = this.getView().getModel("GIBatch");
        var getReason = oModel.getProperty("/ReasonMovement");
        var filterReason = getReason.find(reason => reason.ReasonMvt === sReason);
        if (filterReason) {
          return filterReason.ReasonMvtDesc
        } else {
          return "";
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
      _setStatusText: function (sEmty, sActual, sNetQty) {
        var tolerancePercen = 1;
        var NetQtyPlus, NetQtyMinus;
        if (sEmty === true) {
          NetQtyPlus = parseFloat(sNetQty) + tolerancePercen;
          NetQtyMinus = parseFloat(sNetQty) - tolerancePercen;
          if (parseFloat(sActual) > parseFloat(NetQtyPlus)) {
            return "Over"
          } else if (parseFloat(sActual) < parseFloat(NetQtyMinus)) {
            return "Under"
          } else {
            return "Done"
          }
        } else {
          return " "
        }
      },
      _setStatusColor: function (sEmty, sActual, sNetQty) {
        var tolerancePercen = 0.1;
        var NetQtyPlus, NetQtyMinus;
        if (sEmty === true) {
          NetQtyPlus = parseFloat(sNetQty) + tolerancePercen;
          NetQtyMinus = parseFloat(sNetQty) - tolerancePercen;
          if (parseFloat(sActual) > parseFloat(NetQtyPlus)) {
            return sap.ui.core.MessageType.Error;
          } else if (parseFloat(sActual) < parseFloat(NetQtyMinus)) {
            return sap.ui.core.MessageType.Error;
          } else {
            return sap.ui.core.MessageType.Success;
          }
        } else {
          return sap.ui.core.MessageType.None;
        }
      },
      // sScreenType, sBatch, sLocation, sActual, sOnHand,sUse, sQty, sConvertQty,sTank,sUnit,sIndex,sType

      calculateNetQty: async function (sUseQty, Size, sUnit, sNetQty, sScreenType, sMaterial, sPlant, sBatch, sLocation, sActual, sOnHand, sQty, sConvertQty, sTank, sRemainStock, sRemainParrallel, sIndex, sType) {
        var oModel = this.getView().getModel("GIBatch");

        if (sUnit === "L30") {

          var getRemain = this.remaintainStock(sScreenType, sBatch, sLocation, sActual, sOnHand, sUseQty, sQty, sConvertQty, sTank, sUnit, true, sRemainStock, sRemainParrallel, true, sIndex, sType);
          getRemain = getRemain.replace(/,/g, '');
          // getRemain = parseFloat(getRemain) + parseFloat(sActual);


          if (typeof this.oBatchDialog !== "undefined") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "NetQty", getRemain);
          };
          return customFormat.FormatCurrency(parseFloat(getRemain));

          // getRemain = getRemain.replace(/,/g, '');
          // 
          // var  PartFullConvert= await this.convertUom(
          //   sMaterial,
          //   sPlant,
          //   sBatch,
          //   sUnit,
          //   "KG",
          //   parseFloat(getRemain),
          //   parseFloat(0),
          //   parseFloat(0),
          // );

          // customFormat.FormatCurrency(parseFloat(sNetQty))


        } else {

          var result = parseFloat(Size) * parseFloat(sUseQty);

          if (isNaN(result)) {
            result = "0.000";
          }
          if (typeof this.oBatchDialog !== "undefined") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "NetQty", result);

          }
          return customFormat.FormatCurrency(result);
        }

      },
      ReturnActual: function (Before, After, sScreenType) {
        var result;
        if (sScreenType == "02") {
          result = parseFloat(After) - parseFloat(Before);
        } else if (sScreenType == "03") {
          result = parseFloat(Before) - parseFloat(After);
        }
        if (isNaN(result)) {
          result = 0;
        }

        return result;
      },

      calculateActual: function (sUnit, sBaseUnit, sParallelUoM, sConvertUnit, Before, After, sScreenType, sCWM, sParallelQty, sConvertQty, sIndex, sType) {


        var result = this.ReturnActual(Before, After, sScreenType);
        // 
        if (typeof this.oBatchDialog !== "undefined") {
          result = parseFloat(result).toFixed(2);
          if (sScreenType === "02") {
            if (sCWM === true && sParallelUoM === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", result);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Actual", result);


            } else {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", result);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Actual", result);

            }
          } else if (sScreenType == "03") {
            // this.upDateModel(sType, sIndex, "ConvertQty", result);
            if (sCWM === true && sParallelUoM === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", result);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Actual", result);
            } else {
              console.log(result)
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", result);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Actual", result);

            }
          }

        }
        return customFormat.FormatCurrency(result);
      },

      calculatePartFull: async function (
        Qty,
        Size,
        Before,
        After,
        sScreenType,
        sEmty,
        sGainLoss,
        sNetQty,
        sUnit,
        sMaterial,
        sPlant,
        sBatch,
        sIndex,
        sType
      ) {
        // var getRemain = this.remaintainStock(sScreenType, sBatch, sLocation, sActual, sOnHand,sUseQty, sQty, sConvertQty,sTank,sUnit,sIndex,sType);
        //   getRemain = getRemain.replace(/,/g, '');
        var result = 0.000;
        var NetQty = parseFloat(sNetQty);
        var ActualUsed = this.ReturnActual(Before, After, sScreenType)
        result = parseFloat(NetQty) - parseFloat(ActualUsed);
        if (isNaN(result)) {
          result = 0;
        }

        // if (sUnit === "L30") {
        //   result = NetQty;
        //   // NetQty = await this.convertUom(
        //   //   sMaterial,
        //   //   sPlant,
        //   //   sBatch,
        //   //   "KG",
        //   //   sUnit,
        //   //   parseFloat(NetQty),
        //   //   parseFloat(0),
        //   //   parseFloat(0),
        //   // );

        // } else {
        //   // parseFloat(Size) * parseFloat(Qty);

        //   // result = this.formatNumberWithCommas(result);

        // }

        if (sEmty == true) {
          result = "0.000";
        }
        // else {
        //   // if (sType === "addMany") {
        //   //   if (parseFloat(ActualUsed) > NetQty) {
        //   //     result = "0.000";
        //   //   }
        //   // }
        // }
        if (typeof this.oBatchDialog !== "undefined") {
          result = parseFloat(result).toFixed(3)
          // var batchDialogModel = this.oBatchDialog.getModel();
          callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "PartFull", result);
          // batchDialogModel.setProperty("/PartFull", result);

          // if (parseFloat(result) < 0) {
          //   // batchDialogModel.setProperty("/PartFull", 0);
          //   // batchDialogModel.setProperty("/EmptyTank", true);
          // } else {
          //   // if (parseFloat(sGainLoss) === 0) {
          //   //   batchDialogModel.setProperty("/EmptyTank", false);
          //   // }

          // }
        }

        return customFormat.FormatCurrency(result);
      },
      PartFullConvert: async function (sMaterial, sPlant, sBatch, sPartFull, sUnit, sBaseUnit) {
        var PartFullQty = await this.convertUom(
          sMaterial,
          sPlant,
          sBatch,
          "KG",
          sBaseUnit,
          parseFloat(sPartFull),
          parseFloat(0),
          parseFloat(0),
        );



        return customFormat.FormatCurrency(PartFullQty);
      },

      calculateLG: function (
        Qty,
        Size,
        Before,
        After,
        sScreenType,
        sEmty,
        sNetQty,
        sPartFull,
        sActual,
        sUnit,
        sBatch,
        sLocation,
        sRemainParrallel,
        sIndex,
        sType
      ) {
        var ActualUsed = this.ReturnActual(Before, After, sScreenType);
        //  var result = parseFloat(ActualUsed) - parseFloat(sNetQty);
        // parseFloat(this._PassDB.RequirementQty)
        // result = this.formatNumberWithCommas(result);

        // var remaintainParallel = this.remaintainParallel(sScreenType, sBatch, sLocation, sActual, sEmty, sUnit, sRemainParrallel, sIndex, sType) 
        // remaintainParallel = remaintainParallel.replace(/,/g, '');
        // remaintainParallel = parseFloat(remaintainParallel);
        var result = 0.000;
        // if (sUnit === "L30") {
        //   result = parseFloat(sNetQty);

        // } else {

        // }
        result = parseFloat(ActualUsed) - parseFloat(sNetQty);
        // result = result + parseFloat(remaintainParallel);
        if (isNaN(result)) {
          result = 0;
        }
        if (sEmty == false) {
          // if (sType === "addMany") {
          //   if (parseFloat(ActualUsed) > NetQty) {
          //     result = result;
          //   } else {
          //     result = "0.000";
          //   }

          // } else {
          //   result = "0.000";
          // }
          result = "0.000";
        }
        if (typeof this.oBatchDialog !== "undefined") {
          result = parseFloat(result).toFixed(3);
          callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "GainLoss", result);
          // var batchDialogModel = this.oBatchDialog.getModel();
          // batchDialogModel.setProperty("/GainLoss", result);
        }
        return customFormat.FormatCurrency(result);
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
      DisplayVolumeObs: function (sMeterAfter,
        sMeterBefore,
        sTemperature,
        sMaterial,
        sPlant,
        sBatch,
        sDensity,
        sDL,
        sIndex,
        sType) {
        var VolumeObs = parseFloat(sMeterAfter) - parseFloat(sMeterBefore);
        if (sDL === "D/L") {

          VolumeObs = parseFloat(VolumeObs) * 10;
        } else if (sDL === "L") {
          VolumeObs = parseFloat(VolumeObs);
        }
        return customFormat.FormatCurrency(VolumeObs);

      },
      calculateQtyL30: async function (
        sMeterAfter,
        sMeterBefore,
        sTemperature,
        sMaterial,
        sPlant,
        sBatch,
        sDensity,
        sDL,
        sIndex,
        sType
      ) {
        var VolumeObs = parseFloat(sMeterAfter) - parseFloat(sMeterBefore);
        var encodedVolumeObs = encodeURIComponent(VolumeObs + "m");
        var encodedTemperature = encodeURIComponent(
          parseFloat(sTemperature) + "m"
        );
        if (sDL === "D/L") {
          VolumeObs = VolumeObs * 10;
        } else if (sDL === "L") {
          VolumeObs = VolumeObs;
        }


        var getQtyL30 = await this.convertUom(
          sMaterial,
          sPlant,
          sBatch,
          "LOB",
          "L30",
          parseFloat(VolumeObs),
          parseFloat(sTemperature).toFixed(2),
          parseFloat(0),
        );

        var L30 = getQtyL30;


        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
          var getObj = batchDialogModel.getObject("/")
          // L30 = L30.toFixed(3)
          callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", L30);
          // batchDialogModel.setProperty("/Qty", L30);
          this._PassValueToCalConvert(getObj, sIndex, sType)
        }
        return customFormat.FormatCurrency(L30);
      },
      calculateConvert: async function (
        sConvertUnit,
        sParallelUoM,
        sQty,
        sActual,
        sParallelQty,
        sConvertQty,
        sCWM,
        sOnHand,
        sUse,
        sTank,
        sFull,
        sUnit,
        sUnitBase,
        sMat,
        sPlant,
        sBatch,
        sLocation,
        sDen,
        sTemp,
        sScreenType,
        sSelectUnit,
        sRefItem,
        sRemainStock,
        sRemainParrallel,
        sNetQty,
        sIndex,
        sType
      ) {
        var setQty, setUnitIn, setUnitOut, setConvertUnitOut, setConvertUnitIn;
        let setDen = 0;
        if (sScreenType === "03") {
          if (sCWM === true && sTank === true && sUnitBase !== "L30") {
            setQty = sUse;
            setUnitIn = sUnitBase;
            setUnitOut = sUnitBase

          } else {
            if (sCWM === true && sParallelUoM === "KG") {
              setQty = sParallelQty;
              setUnitIn = sParallelUoM
            } else {
              if (sUnit === "KG") {
                console.log(true)
                setQty = sActual;
                setUnitIn = sUnit;
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "KG");
              } else {
                setQty = sConvertQty;
                setUnitIn = sConvertUnit;
              }

            }
            setUnitOut = sUnitBase
          }
        } else if (sScreenType === "04") {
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
          console.log(this._ListPO.OrderType)
          if (sCWM === true && parseFloat(sDen) === 0) {
            if (sPlant === "R002") {
              let denSTD = 0.000;
              if (this._ListPO.OrderType === "DT01" || this._ListPO.OrderType === "DT03") {
                denSTD = await this.findDenStd(sMat);

                setDen = denSTD;
              } else {
                if (parseFloat(sDen) === 0) {
                  denSTD = await this.findDenStd(sMat);

                  setDen = denSTD;
                }


              }

            }

          }


        } else if (sScreenType === "02") {
          if (sCWM === true && sParallelUoM === "KG") {
            setQty = sActual;
            setUnitIn = sParallelUoM;
          } else {
            setQty = sActual;
            setUnitIn = sConvertUnit;
          }

          setUnitOut = sUnitBase;
          // setQty = sConvertQty;
          // setUnitIn = sUnit;

        } else if (sScreenType === "01") {
          if (sCWM === true && sParallelUoM === "KG") {
            setUnitOut = sParallelUoM

          } else {
            setUnitOut = sConvertUnit

          }
          setQty = sQty;
          setUnitIn = "L30";
        }
        console.log(setDen)

        var conVertUnit = await this.convertUom(
          sMat,
          sPlant,
          sBatch,
          setUnitIn,
          setUnitOut,
          parseFloat(setQty),
          parseFloat(sTemp).toFixed(2),
          parseFloat(setDen),
        );

        if (typeof this.oBatchDialog !== "undefined" && typeof conVertUnit !== "undefined") {
          if (sScreenType === "03") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
            this.oBatchDialog.getModel().refresh(true)
            // this.upDateModel(sType, sIndex, "Actual", conVertUnit);
          } else if (sScreenType === "02") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);

          } else if (sScreenType === "04") {
            if (sCWM === true) {
              if (sParallelUoM === sSelectUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
                if (sParallelUoM === sConvertUnit) {
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", "0.000");
                  callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "");
                } else {
                  var conVertQty = await this.convertUom(
                    sMat,
                    sPlant,
                    sBatch,
                    setUnitIn,
                    sConvertUnit,
                    parseFloat(setQty),
                    parseFloat(sTemp).toFixed(2),
                    parseFloat(setDen),
                  );
                  if (conVertQty) {
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertQty);
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", sConvertUnit);
                  } else {
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", 0.000);
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", "");
                  }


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
                  var conVertQty = await this.convertUom(
                    sMat,
                    sPlant,
                    sBatch,
                    setUnitIn,
                    "KG",
                    parseFloat(setQty),
                    parseFloat(sTemp).toFixed(2),
                    parseFloat(setDen),
                  );
                  if (conVertQty) {
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertQty);
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");
                  } else {
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", 0.000);
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", "KG");
                  }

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

                  var conVertQty = await this.convertUom(
                    sMat,
                    sPlant,
                    sBatch,
                    setUnitIn,
                    sConvertUnit,
                    parseFloat(setQty),
                    parseFloat(sTemp).toFixed(2),
                    parseFloat(setDen),
                  );
                  if (conVertQty) {
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertQty);
                    callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", sConvertUnit);
                  }





                }

              }
            } else if (sCWM === false) {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", "0.000");
              if (sSelectUnit === sConvertUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Unit", setUnitOut);

              } else if (sUnit === sSelectUnit) {
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertUnit);
                callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", setUnitOut);
              }
            }
            // if (sParallelUoM === sSelectUnit || sSelectUnit === sConvertUnit) {
            //   callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", conVertUnit);
            //   callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Unit", setUnitOut);

            // } else if (sUnit === sSelectUnit) {
            //   if (sCWM === true && setUnitOut === "KG") {
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertUnit);
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", setUnitOut);
            //   } else {
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertUnit);
            //     callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", setUnitOut);
            //   }
            // }
          } else if (sScreenType === "01") {
            if (sCWM === true && setUnitOut === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelQty", conVertUnit);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ParallelUoM", setUnitOut);
            } else {
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", conVertUnit);
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertUnit", setUnitOut);
            }
          }
        }

        // return conVertUnit;
      },
      calculatePlanQtyObs: async function (sMat, sPlant, sBatch, sQty, sTemp, sBaseUnit, sScreenType, sIndex, sType) {

        // return customFormat.FormatCurrency();
      },
      remaintainParallel: function (sScreenType, sBatch, sLocation, sActual, sTank, sUnit, sRemainParrallel, sGainLoss, sIndex, sType) {


        var setOnHand = 0.000;
        var setQty = 0.000;
        var sumQty = 0.000, remain = 0.000;
        setOnHand = sRemainParrallel;
        setQty = sActual;
        if (sType === "addMany") {
          var objectArr = this.oBatchDialog.getModel("dialog").getProperty("/listItem")
          var objectsRange;

          //  if(sTank === true && sUnit === "L30" ){
          //       setIndex = 0;
          //    }else{
          //     setIndex = 1;
          //    }
          objectsRange = objectArr.slice(0, sIndex + 1);

          var sumMany = 0.000;
          objectsRange = objectsRange.filter(item => item.Batch === sBatch && item.Location === sLocation);



          if (sIndex === 0) {

            if (sTank === false) {

              setOnHand = parseFloat(setOnHand) + parseFloat(sGainLoss);
              remain = parseFloat(setOnHand) - parseFloat(setQty);
              return customFormat.FormatCurrency(remain.toFixed(3));
            } else if (sTank === true) {
              if (sUnit === "L30") {
                remain = parseFloat(setOnHand) - parseFloat(setOnHand);

              } else {
                remain = parseFloat(setOnHand) - parseFloat(setQty);
              }
              return customFormat.FormatCurrency(remain.toFixed(3));
            }


          } else {
            if (objectsRange.length > 0) {
              sumMany = objectsRange.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Actual), 0);
              var sumGainLoss = objectsRange.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.GainLoss), 0);

              setOnHand = parseFloat(setOnHand) + parseFloat(sumGainLoss);
              // sumQty = parseFloat(sumQty) + parseFloat(sumGainLoss);
              remain = parseFloat(setOnHand) - parseFloat(sumMany);
              // if (sParallel === true) {
              //   objectsRange.splice(sIndex, 1);
              //   sumMany = objectsRange.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Actual), 0);
              // } else if (sParallel === false) {
              //   sumMany = objectsRange.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);
              // }
            }


            // if (sTank === false) {
            //   sumQty = parseFloat(sumQty) + parseFloat(sumMany);
            //   remain = parseFloat(setOnHand) - parseFloat(sumQty);
            // } else if (sTank === true) {
            //   if (sDisplay === true) {
            //     if(sUnit === "L30"){
            //       remain = parseFloat(setOnHand) - parseFloat(setOnHand);

            //     }else{
            //       
            //       
            //       remain = parseFloat(setOnHand) - parseFloat(sumMany);
            //     }
            //   } else if (sDisplay === false) {
            //     remain = parseFloat(setOnHand) - parseFloat(sumMany);
            //   }

            // }



            return customFormat.FormatCurrency(remain.toFixed(3));
          }
        } else {
          if (sScreenType === "02") {

            remain = parseFloat(setOnHand) - parseFloat(setQty);
          } else if (sScreenType === "03") {
            setOnHand = parseFloat(setOnHand) + parseFloat(sGainLoss);
            // remain = parseFloat(setQty)+ parseFloat(sGainLoss);
            // 
            remain = parseFloat(setOnHand) - parseFloat(setQty);
            // 
            // 
            // if (sParallel === true) {
            //   remain = parseFloat(setOnHand)
            // } else {
            //   if (sTank === false) {
            //     remain = parseFloat(setQty);
            //     remain = parseFloat(setOnHand) - parseFloat(remain);
            //   } else if (sTank === true) {
            //     if (sDisplay === true) {
            //       if(sUnit === "L30"){
            //         remain = parseFloat(setOnHand) - parseFloat(setOnHand);

            //       }else{
            //         remain = parseFloat(setOnHand) - parseFloat(setQty);
            //         
            //       }
            //     } else if (sDisplay === false) {
            //       remain = parseFloat(setOnHand);
            //     }
            //   }

            // }




          } else if (sScreenType === "04" || sScreenType === "01") {

            remain = parseFloat(setOnHand) - parseFloat(setQty);
          }
          return customFormat.FormatCurrency(remain.toFixed(3));

        }


      },

      remaintainStock: function (sScreenType, sBatch, sLocation, sActual, sOnHand, sUse, sQty, sConvertQty, sTank, sUnit, sParallel, sRemainStock, sRemainParrallel, sDisplay, sIndex, sType) {
        // async function (sScreenType, sBatch, sLocation, sActual, sOnHand,sUse, sQty, sConvertQty,sIndex,sType) {
        var oModel = this.getView().getModel("GIBatch");
        var getListItem = oModel.getProperty("/ComponentList");
        var getBatchhelp = oModel.getProperty("/BatchHelpList");
        var setOnHand = 0.000;
        var setQty = 0.000;
        // const foundObject = getBatchhelp.find(obj => obj.Batch === sBatch);
        var sumQty = 0.000, remain = 0.000;

        if (sParallel === true) {
          setOnHand = sRemainParrallel;
          setQty = sActual;
        } else if (sParallel === false) {
          setOnHand = sRemainStock;
          setQty = sQty;
        }

        // getListItem = getListItem.filter(item => item.Batch === sBatch && item.Location === sLocation );
        // var newList = [];
        // if (getListItem) {
        //   getListItem.forEach(function(object) {
        //     if (object.GI === true && object.CancelConfirm === true) {
        //       newList.push(object);
        //     }else if(object.GI === false){
        //       newList.push(object);
        //     }
        //   });
        // }

        // getListItem = getListItem.filter(item => item.GI === true &&  item.Batch === sBatch && item.Location === sLocation);
        if (sType === "addMany") {
          var objectArr = this.oBatchDialog.getModel("dialog").getProperty("/listItem")
          var objectsRange, setIndex;

          if (sTank === true && sUnit === "L30") {
            setIndex = 0;
          } else {
            setIndex = 1;
          }
          objectsRange = objectArr.slice(0, sIndex + setIndex);
          // if(sUnit === "L30"){
          //    objectsRange = objectArr.slice(0, sIndex);
          // }else{

          // }
          // 
          var sumMany = 0.000;
          var sumGainLoss = 0.000;
          objectsRange = objectsRange.filter(item => item.Batch === sBatch && item.Location === sLocation);
          // sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);

          if (sParallel === true) {
            // sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Actual), 0);

          }



          if (sIndex === 0) {
            if (sParallel === true) {
              remain = parseFloat(setOnHand);
              return customFormat.FormatCurrency(remain.toFixed(3));

            } else {
              if (sTank === false) {
                remain = parseFloat(setQty);
                remain = parseFloat(setOnHand) - parseFloat(remain);
                return customFormat.FormatCurrency(remain.toFixed(3));
              } else if (sTank === true) {
                if (sUnit === "L30") {
                  remain = parseFloat(setOnHand) - parseFloat(setOnHand);

                } else {
                  remain = parseFloat(setOnHand) - parseFloat(setQty);
                }
                return customFormat.FormatCurrency(remain.toFixed(3));
              }

            }

          } else {
            if (objectsRange.length > 0) {

              if (sParallel === true) {
                objectsRange.splice(sIndex, 1);
                sumMany = objectsRange.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Actual), 0);


              } else if (sParallel === false) {
                sumMany = objectsRange.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);

              }
            }

            if (sParallel === true) {
              // sumQty = parseFloat(sumQty) + parseFloat(sumMany);
              remain = parseFloat(setOnHand) - parseFloat(sumMany);

            } else {

              if (sTank === false) {
                sumQty = parseFloat(sumQty) + parseFloat(sumMany);
                remain = parseFloat(setOnHand) - parseFloat(sumQty);
              } else if (sTank === true) {
                if (sDisplay === true) {
                  if (sUnit === "L30") {
                    remain = parseFloat(setOnHand) - parseFloat(setOnHand);

                  } else {

                    // sumQty = parseFloat(setQty) + parseFloat(sumMany);
                    remain = parseFloat(setOnHand) - parseFloat(sumMany);
                  }
                } else if (sDisplay === false) {
                  remain = parseFloat(setOnHand) - parseFloat(sumMany);
                }

              }
            }


            return customFormat.FormatCurrency(remain.toFixed(3));
          }
        } else {
          // if (newList) {
          if (sScreenType === "02") {
            // sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);
            // remain = parseFloat(setQty) + parseFloat(sumQty);
            remain = parseFloat(setOnHand) - parseFloat(setQty);
          } else if (sScreenType === "03") {
            // sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);
            // if(sParallel === true){
            //   sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Actual), 0);

            // }
            // if(sUnit === "L30"){
            //   // remain =  parseFloat(sumQty);
            // }else{
            //   remain = parseFloat(setQty) ;

            // }
            if (sParallel === true) {
              remain = parseFloat(setOnHand)
            } else {
              if (sTank === false) {
                remain = parseFloat(setQty);
                remain = parseFloat(setOnHand) - parseFloat(remain);
              } else if (sTank === true) {
                if (sDisplay === true) {
                  if (sUnit === "L30") {
                    remain = parseFloat(setOnHand) - parseFloat(setOnHand);

                  } else {
                    remain = parseFloat(setOnHand) - parseFloat(setQty);

                  }
                } else if (sDisplay === false) {
                  remain = parseFloat(setOnHand);
                }
              }

            }




          } else if (sScreenType === "04" || sScreenType === "01") {
            // sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);

            // remain = parseFloat(setQty) + parseFloat(sumQty);
            remain = parseFloat(setOnHand) - parseFloat(setQty);
          }
          return customFormat.FormatCurrency(remain.toFixed(3));
          // } else {
          //   return 0.000;
          // }
        }

        // }.bind(this),

      },
      findDensityStd: async function (Material, Plant, Batch) {

        var Density, getDensity;
        if (Material) {

          if (typeof Batch === undefined || Batch.length === 0) {

            getDensity = await new Promise((resolve, reject) => {
              var setPath =
                "/GetStdDensitySet(Material='" + encodeURIComponent(Material) + "')";
              this._oModel.read(setPath, {
                method: "GET",
                success: (oData) => {

                  resolve(oData.Density);
                },
                error: (oError) => {
                  console.error(oError);
                  reject("0.000");
                },
              });
            });
            Density = await getDensity;


          } else {
            getDensity = new Promise((resolve, reject) => {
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
                  console.error(oError);
                  reject(0);
                },
              });
            });
            Density = await getDensity;



          }

          if (Plant === "R002") {
            if (parseFloat(Density) === 0) {
              getDensity = await new Promise((resolve, reject) => {
                var setPath =
                  "/GetStdDensitySet(Material='" + encodeURIComponent(Material) + "')";
                this._oModel.read(setPath, {
                  method: "GET",
                  success: (oData) => {

                    resolve(oData.Density);
                  },
                  error: (oError) => {
                    console.error(oError);
                    reject("0.000");
                  },
                });
              });
              Density = await getDensity;
            }

          }


          return Density;
        }
      },
      findDensity: async function (oBatchObj) {
        // 
        if (oBatchObj.Material && oBatchObj.Plant && oBatchObj.Batch) {
          var getDensity = new Promise((resolve, reject) => {
            var setPath =
              "/GetDensitySet(Material='" +
              encodeURIComponent(oBatchObj.Material) +
              "',Plant='" +
              encodeURIComponent(oBatchObj.Plant) +
              "',Batch='" +
              encodeURIComponent(oBatchObj.Batch) +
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
        }

        return Density;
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
          // 
          // var Density = await getDensity;
          return Density;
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
      findSize: async function (Material) {
        const Size = await new Promise((resolve, reject) => {
          var setPath = "/GetSizeSet(Material='" + encodeURIComponent(Material) + "')";
          this._oModel.read(setPath, {
            method: "GET",
            success: (oData) => {

              resolve(oData.Size);
            },
            error: (oError) => {
              console.error(oError);
              reject(0);
            },
          });
        });

        return Size;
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

            element = this._detectBidingID(valueForm, oContext, sType, 0);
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

      _setFormatAddManyForm: function (oContext, sType, sIdex) {
        var MRPController;
        var getSelectedIcontab = this.getView().byId("ScreenType");
        MRPController = getSelectedIcontab.getSelectedKey();

        var result = GIForm.findFormName(MRPController);
        var fElements = [];
        var element;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          Object.entries(value.form).forEach(([keyForm, valueForm]) => {
            element = this._detectBidingID(valueForm, oContext, sType, sIdex);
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

      _detectBidingID: function (oValForm, oContext, sType, sIndex) {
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
            path: callFunction.formatPath("01", sType, "Unit"),
          };
        }

        if (getScreenType === "03" || getScreenType === "01") {
          setBaseUnit = {
            path: callFunction.formatPath("01", sType, "BaseUnit"),
          };
        } else {
          setBaseUnit = {
            path: callFunction.formatPath("01", sType, "Unit"),
          };
        }
        var setQtyEnable, setUnitEnable;
        if (getScreenType === "03" || getScreenType === "01" || getScreenType === "02") {
          setQtyEnable = false;
        } else {
          setQtyEnable = true;
        }
        if (getScreenType === "03" || getScreenType === "01") {
          setUnitEnable = false;
        } else {
          setUnitEnable = true;
        }

        switch (oValForm.valueID) {
          case "Material":
            oInputHelp = new Input({
              enabled: false,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "GIBatch>/ProductCodeList",
                template: new sap.ui.core.Item({
                  text: "{GIBatch>ProductCode}",
                }),
              },
              valueHelpRequest: this.onValueHelpProductCode.bind(this),
              value: { path: callFunction.formatPath("01", sType, "Material"), formatter: customFormat.FormatZeroMatCode },
              valueLiveUpdate: true,
              showClearIcon: false,
              suggestionItemSelected: function (oEvent) {
                this.onChangeMaterial(oEvent, sType, sIndex);
              }.bind(this),
              liveChange: function (oEvent) {
                this.onChangeMaterial(oEvent, sType, sIndex);
              }.bind(this),
              change: function (oEvent) {
                this.onChangeMaterial(oEvent, sType, sIndex);
              }.bind(this),
            });
            var setFeildMat = [];

            var changeBtn = new sap.m.Button({
              layoutData: new GridData({
                span: "XL1 L2 M2 S3",
              }),
              press: this.ChangeMatBtn.bind(this),
              text: "Change",
            });
            if (this._detectScreenType() === "03" || this._detectScreenType() === "04") {
              if (sType === "addNew") {
                oInputHelp.setLayoutData(
                  new GridData({
                    span: "XL1 L2 M3 S8",
                  })
                );
                setFeildMat.push(oInputHelp);
                setFeildMat.push(changeBtn);
              } else {
                setFeildMat.push(oInputHelp);
              }

            } else {
              setFeildMat.push(oInputHelp);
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
              suggest: this.onSuggestLocation.bind(this),
              valueHelpRequest: function (oEvent) {
                this.onValueHelpStorage(oEvent, sType);
              }.bind(this),
              value: { path: callFunction.formatPath("01", sType, "Location") },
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
            var enabledCheckBox = this._parts.length > 1 ? true : false;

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
              valueHelpRequest: function (oEvent) {
                this.onValueHelpBatchNo(oEvent, sType);
              }.bind(this),
              value: { path: callFunction.formatPath("01", sType, "Batch") },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggest: this.onSuggestBatch.bind(this),
              suggestionItemSelected: function (oEvent) {
                this.onChangeBatch(oEvent, sType, sIndex);
              }.bind(this),
              liveChange: function (oEvent) {
                this.onChangeBatch(oEvent, sType, sIndex);
              }.bind(this),
              change: function (oEvent) {
                this.onChangeBatch(oEvent, sType, sIndex);
              }.bind(this),
              layoutData: new GridData({
                span: "XL1 L2 M3 S7",
              }),
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp, new sap.m.CheckBox({
                text: "Config Cust",
                // valueLiveUpdate: true,
                enabled: enabledCheckBox,
                editable: true,
                layoutData: new GridData({
                  span: "XL1 L2 M2 S5",
                }),
              })],
            });

            break;
          case "SupplierBatch":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: true,
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    path: callFunction.formatPath("01", sType, "SupplierBatch"),
                  },
                  editable: true,
                  valueLiveUpdate: true,
                }),
              ],
            });

            break;
          case "Density30":
            var setVisibleDen30 = false;
            if (this._PassDB.MRPController.startsWith("J") || this._PassDB.MRPController.startsWith("R") || this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("F")) {
              setVisibleDen30 = true;
            }
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: setVisibleDen30,
              fields: new Input({
                value: {
                  path: callFunction.formatPath("01", sType, "Density30")
                  // parts: [
                  //   {
                  //     path: callFunction.formatPath("01", sType, "Material"),
                  //   },
                  //   {
                  //     path: callFunction.formatPath("01", sType, "Plant"),
                  //   },
                  //   {
                  //     path: callFunction.formatPath("01", sType, "Batch"),
                  //   },

                  // ],
                  // formatter: this.Density30.bind(this),
                },
                valueLiveUpdate: true,
                enabled: false,
                // description: { path: callFunction.formatPath("01", sType, "BaseUnit") },
                fieldWidth: "60%",
              }),
            });
            break;
          case "Qty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: new Input({
                value: {
                  path: callFunction.formatPath("01", sType, "Qty"), type: 'sap.ui.model.type.Float',
                  formatOptions: customFormat.formatComma(),
                  // constraints: customFormat.formatConstraint()
                },
                change: function (oEvent) {
                  this.onSubmit(oEvent, 'Qty', sType, sIndex);
                }.bind(this),
                liveChange: function (oEvent) {
                  this.onChange(oEvent, 'Qty', sType, sIndex);
                }.bind(this),

                // valueLiveUpdate: true,
                // type: "Number",
                enabled: {
                  parts: [
                    {
                      value: "Qty",
                    },
                    {
                      value: "Enabled",
                    },
                    {
                      path: callFunction.formatPath("01", sType, "ScreenType"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "SelectUnit"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "Unit"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "ParallelUoM"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "ConvertUnit"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "CWM"),
                    },
                  ],
                  formatter: this.visibleFieldInput.bind(this)
                },

                description: { path: callFunction.formatPath("01", sType, "BaseUnit") },
                fieldWidth: "60%",
              }),
              visible: {
                parts: [
                  {
                    value: "Qty",
                  },
                  {
                    value: "Visible",
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              }
            });
            break;
          case "DenAir":
            var setVisibleDenAir = false;
            if (this._PassDB.MRPController.startsWith("J") || this._PassDB.MRPController.startsWith("R") || this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("F")) {
              setVisibleDenAir = true;
            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: setVisibleDenAir,
              fields: [
                new Input({
                  // planMeter: "",
                  // planMeterUnit: "",
                  value: {
                    parts: [{
                      path: callFunction.formatPath("01", sType, "Material"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "Plant"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "Batch"),
                    },],
                    formatter: async function (sMat, sPlant, sBatch) {
                      var Density30 = await this.Density30(sMat, sPlant, sBatch);

                      if (Density30 && parseFloat(Density30) > 0) {
                        var calDen = parseFloat(Density30) - 0.0011
                        calDen = Number(calDen.toPrecision(5));
                        return calDen;
                      } else {
                        return 0
                      }

                    }.bind(this),
                  },
                  enabled: false,

                }),
              ],
            });
            break;
          case "OnHand":
            var setFeild = [];
            setFeild = [
              new Input({
                value: {
                  path: callFunction.formatPath("01", sType, "OnHand"), type: 'sap.ui.model.type.Float', formatOptions: customFormat.formatComma()
                },
                // change: function (oEvent) {
                //   this.onSubmit(oEvent, 'OnHand', sType, sIndex);
                // }.bind(this),
                // liveChange: this.onChange.bind(this),
                // valueLiveUpdate: true,
                // type: "Number",
                enabled: false,
                description: { path: callFunction.formatPath("01", sType, "Unit") },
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
          case "UseQty":
            var setFeild = [];

            setFeild = [
              new Input({
                value: {
                  path: callFunction.formatPath("01", sType, "UseQty"), type: 'sap.ui.model.type.Float', formatOptions: customFormat.formatComma()
                },
                change: function (oEvent) {
                  this.onSubmit(oEvent, 'UseQty', sType, sIndex);
                }.bind(this),
                // liveChange: this.onChange.bind(this),
                // valueLiveUpdate: true,
                // type: "Number",
                enabled: true,
                description: { path: callFunction.formatPath("01", sType, "Unit") },
                fieldWidth: "60%",
              }),
            ];
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: {
                parts: [{ path: callFunction.formatPath("01", sType, "BaseUnit") }],
                formatter: function (sBaseUnit) {
                  if (sBaseUnit === "L30") {
                    return false

                  } else {
                    return true

                  }
                }.bind(this),
              },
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
                  value: { path: "GIBatch>/GI/WithdrawalQty", type: 'sap.ui.model.type.Float' },
                  enabled: false,
                  editable: true,
                  description: this._PassDB.Unit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "WithdrawalEntry":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      {
                        path: callFunction.formatPath("01", sType, "Material"),
                      },
                      {
                       value: this._PlantId,
                      },
                      {
                        path:"GIBatch>/GI/WithdrawalQty",
                      },
                      {
                        value: this._PassDB.Unit,
                      },
                      {
                        path: callFunction.formatPath("01", sType, "SelectUnit"),
                      },

                    ],
                    formatter: async function (sMaterial,sPlant,sWithdrawal,sUnit,sSelectUnit) {

                       let setWitdraw = await this.convertUom(
                          sMaterial,
                          sPlant,
                          "",
                          sUnit,
                          sSelectUnit,
                          parseFloat(sWithdrawal),
                          parseFloat(0),
                          parseFloat(0),
                        );
                        console.log(setWitdraw)
                        return setWitdraw

                    }.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: { path: callFunction.formatPath("01", sType, "SelectUnit") },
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
              visible: this._checkFilling ? true : false,
              fields: [
                new Input({
                  value: { path: "GIBatch>/GI/RequirementQty", type: 'sap.ui.model.type.Float' },
                  enabled: false,
                  editable: true,
                  description: this._PassDB.Unit,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "PlanGR":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: this._checkFilling ? true : false,
              fields: [
                new Input({
                  value: { path: "GIBatch>/planGR", type: 'sap.ui.model.type.Float' },
                  enabled: false,
                  editable: true,
                  description: { path: callFunction.formatPath("01", sType, "SelectUnit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "PlanDamage":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: this._checkFilling ? true : false,
              fields: [
                new Input({
                  value: { path: "GIBatch>/planDamage", type: 'sap.ui.model.type.Float' },
                  enabled: false,
                  editable: true,
                  description: { path: callFunction.formatPath("01", sType, "SelectUnit") },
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
                  value: { path: callFunction.formatPath("01", sType, "ItemText") },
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
                    path: callFunction.formatPath("01", sType, "MeterBefore"), type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma2Digit(),
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'MeterBefore', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'MeterBefore', sType, sIndex);
                  }.bind(this),
                  // oninput: function (oEvent) {
                  //   this.onChange(oEvent, 'MeterBefore', sType, sIndex);
                  // }.bind(this),
                  // this.onChange.bind(this),
                  // type: "Number",
                  editable: true,
                  // valueLiveUpdate: true,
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
                    path: callFunction.formatPath("01", sType, "MeterAfter"), type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma2Digit(),
                  },
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'MeterAfter', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'MeterAfter', sType, sIndex);
                  }.bind(this),
                  // attachLiveChange: function (oEvent) {
                  //   this.onChange(oEvent, 'MeterAfter', sType, sIndex);
                  // }.bind(this),
                  // this.onChange.bind(this),
                  // type: "Number",
                  editable: true,
                  // valueLiveUpdate: true,
                  // description: setUnit,
                  // fieldWidth: "60%",
                }),
              ],
            });
            break;

          case "DensityStd":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: new Input({
                value: {
                  parts: [
                    {
                      path: callFunction.formatPath("01", sType, "Material"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "Plant"),
                    },
                    {
                      path: callFunction.formatPath("01", sType, "Batch"),
                    },

                  ],
                  formatter: this.findDensityStd.bind(this),
                },
                valueLiveUpdate: true,
                enabled: false,
                // description: { path: callFunction.formatPath("01", sType, "BaseUnit") },
                fieldWidth: "60%",
              }),
            });
            break;
          case "Density":
            var setVisibleDen = false;
            if (this._PassDB.MRPController.startsWith("J") || this._PassDB.MRPController.startsWith("R") || this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("F")) {
              setVisibleDen = true;
            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: setVisibleDen,
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    path: callFunction.formatPath("01", sType, "Density"), type: 'sap.ui.model.type.Float',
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
              visible: {
                parts: [{ path: callFunction.formatPath("01", sType, "Unit") }],
                formatter: function (sUnit) {
                  if (sUnit === "L30") {
                    return false

                  } else {
                    return true

                  }
                }.bind(this),
              },
              fields: [
                new Input({
                  enabled: false,
                  value: {
                    path: callFunction.formatPath("01", sType, "Size"), type: 'sap.ui.model.type.Float',
                    // parts: [
                    //   {
                    //     path: this.formatPath(sType, "Material"),
                    //   },
                    // ],
                    // formatter: this.findSize.bind(this),
                  },
                  valueLiveUpdate: true,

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
                        path: callFunction.formatPath("01", sType, "UseQty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Size"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Unit"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "NetQty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "ScreenType"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Material"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Plant"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Batch"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Location"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Actual"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "OnHand"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Qty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "ConvertQty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "EmptyTank"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "RemainStock"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "RemainStockParrallel"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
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

            var setInputAtual = {
              value: {
                parts: [
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "BaseUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "MeterBefore"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "MeterAfter"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelQty"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Size"),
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
              valueLiveUpdate: true,
              enabled: false,
              editable: true,
              // fieldWidth: "60%",
            };


            if (this._detectScreenType() === "03" || this._detectScreenType() === "02") {
              setInputAtual.description = {
                parts: [
                  { value: "Actual" },
                  { path: callFunction.formatPath("01", sType, "ConvertUnit") },
                  { path: callFunction.formatPath("01", sType, "ParallelUoM") },
                  { path: callFunction.formatPath("01", sType, "CWM") },
                  { path: callFunction.formatPath("01", sType, "ScreenType") },
                  { path: callFunction.formatPath("01", sType, "Unit") },
                  { path: callFunction.formatPath("01", sType, "BaseUnit") },
                ],
                formatter: this._setUnitUom.bind(this)
              };
              setInputAtual.fieldWidth = "60%"
              result = new FormElement({
                label: new Label({
                  text: oValForm.label,
                }),
                fields: [
                  new Input(setInputAtual)
                ]
              });
              // setInputAtual.setEnabled(false)
            }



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
                        path: callFunction.formatPath("01", sType, "UseQty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Size"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "MeterBefore"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "MeterAfter"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "ScreenType"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "EmptyTank"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "GainLoss"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "NetQty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Unit"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Material"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Plant"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Batch"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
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
          case "PartFullConvert":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      { path: callFunction.formatPath("01", sType, "Material") },
                      { path: callFunction.formatPath("01", sType, "Plant") },
                      { path: callFunction.formatPath("01", sType, "Batch") },
                      {
                        path: callFunction.formatPath("01", sType, "PartFull"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Unit"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "BaseUnit"),
                      },
                    ],
                    formatter: this.PartFullConvert.bind(this),
                  },
                  enabled: false,
                  editable: true,
                  description: { path: callFunction.formatPath("01", sType, "Unit") },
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
                        path: callFunction.formatPath("01", sType, "UseQty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Size"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "MeterBefore"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "MeterAfter"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "ScreenType"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "EmptyTank"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "NetQty"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "PartFull"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Actual"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Unit"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Batch"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Location"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "RemainParrallel"),
                      },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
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
                        path: callFunction.formatPath("01", sType, "MeterBefore"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "MeterAfter"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "DL"),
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
                    path: callFunction.formatPath("01", sType, "Temperature")
                    , type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma(),
                  },
                  // valueLiveUpdate: true,
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'Temperature', sType, sIndex);
                  }.bind(this),
                  // liveChange: function (oEvent) {
                  //   this.onChange(oEvent, 'Temperature', sType, sIndex);
                  // }.bind(this),
                  // this.onChange.bind(this),
                  // type: "Number",
                  editable: true,
                  description: "C",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "VolumeObsQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    parts: [
                      { path: callFunction.formatPath("01", sType, "MeterAfter") },
                      { path: callFunction.formatPath("01", sType, "MeterBefore") },
                      { path: callFunction.formatPath("01", sType, "Temperature") },
                      { path: callFunction.formatPath("01", sType, "Material") },
                      { path: callFunction.formatPath("01", sType, "Plant") },
                      { path: callFunction.formatPath("01", sType, "Batch") },
                      { path: callFunction.formatPath("01", sType, "Density") },
                      { path: callFunction.formatPath("01", sType, "DL") },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],

                    formatter: this.DisplayVolumeObs.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  editable: true,
                  // layoutData: new GridData({
                  //   span: "XL1 L2 M2 S4",
                  // }),
                  description: "L",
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
                      { path: callFunction.formatPath("01", sType, "MeterAfter") },
                      { path: callFunction.formatPath("01", sType, "MeterBefore") },
                      { path: callFunction.formatPath("01", sType, "Temperature") },
                      { path: callFunction.formatPath("01", sType, "Material") },
                      { path: callFunction.formatPath("01", sType, "Plant") },
                      { path: callFunction.formatPath("01", sType, "Batch") },
                      { path: callFunction.formatPath("01", sType, "Density") },
                      { path: callFunction.formatPath("01", sType, "DL") },
                      {
                        value: sIndex,
                      },
                      {
                        value: sType,
                      },
                    ],

                    formatter: this.calculateQtyL30.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  editable: true,
                  // layoutData: new GridData({
                  //   span: "XL1 L2 M2 S4",
                  // }),
                  description: "L30",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "VolumeObs":
            var setVolOb;
            if (getScreenType === "01") {
              setVolOb = "L"
            } else if (getScreenType === "02") {
              setVolOb = "KG"
            } else if (getScreenType === "03") {
              setVolOb = "KG"
            } else if (getScreenType === "04") {
              setVolOb = this._PassDB.Unit;

            }

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: this._checkFilling ? false : true,
              fields: [
                new Input({
                  // planMeter: "",
                  // planMeterUnit: "",
                  value: {
                    parts: [{ path: "GIBatch>/GI/RequirementQty" }, { path: "GIBatch>/GI/WithdrawalQty" }, { path: callFunction.formatPath("01", sType, "Unit") }, { path: callFunction.formatPath("01", sType, "Qty") }, { path: callFunction.formatPath("01", sType, "Actual") }, { value: sIndex }, { value: sType }, { path: callFunction.formatPath("01", sType, "ScreenType") }, { path: callFunction.formatPath("01", sType, "BOM") }, { path: "GIBatch>/ComponentBom" }, { path: "GIBatch>/planMeter" }, { path: "GIBatch>/withDrawMeter" }, { path: "GIBatch>/planMassFlow" }, { path: callFunction.formatPath("01", sType, "Location") }, { path: callFunction.formatPath("01", sType, "Material") }, { path: callFunction.formatPath("01", sType, "Batch") }
                      , { path: callFunction.formatPath("01", sType, "Density") }, { path: callFunction.formatPath("01", sType, "Temperature") }, { path: callFunction.formatPath("01", sType, "temp") }, { path: callFunction.formatPath("01", sType, "MeterAfter") }, { path: callFunction.formatPath("01", sType, "MeterBefore") }, { path: callFunction.formatPath("01", sType, "DL") },],
                    formatter: async function (sReq, sWitdraw, sUnit, sQty, sActual, sIndex, sType, sScreenType, sBom, sComponet, sMeterPlan, sMeterWithDraw, sMassFlow, sLocation, sMaterial, sBatch, sDensity, sTemp, sNew, sMeterAfter, sMeterBefore, sDL) {

                      var setReq = parseFloat(sReq);
                      var setQty = parseFloat(sQty);
                      var setWitdraw = parseFloat(sWitdraw);
                      if (sScreenType === "03") {

                        setQty = parseFloat(sActual);
                        setReq = parseFloat(sComponet.RequirementQty);
                        setWitdraw = parseFloat(sComponet.WithdrawalQty);
                        if (sBom === false) {

                        } else {

                        }
                        setReq = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          "",
                          this._PassDB.Unit,
                          "KG",
                          parseFloat(setReq),
                          parseFloat(0),
                          parseFloat(0),
                        );

                        setWitdraw = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          "",
                          this._PassDB.Unit,
                          "KG",
                          parseFloat(setWitdraw),
                          parseFloat(0),
                          parseFloat(0),
                        );




                      } else if (sScreenType === "04") {

                        setQty = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          sBatch,
                          sUnit,
                          this._PassDB.Unit,
                          parseFloat(sQty),
                          parseFloat(0),
                          parseFloat(0),
                        );

                        setReq = parseFloat(sReq);
                        setWitdraw = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          "",
                          this._PassDB.Unit,
                          "KG",
                          sWitdraw,
                          parseFloat(0),
                          parseFloat(0),
                        );

                      } else if (sScreenType === "02") {
                        setQty = parseFloat(sActual);
                        setReq = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          "",
                          this._PassDB.Unit,
                          "KG",
                          parseFloat(setReq),
                          parseFloat(0),
                          parseFloat(0),
                        );

                        setWitdraw = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          "",
                          this._PassDB.Unit,
                          "KG",
                          sWitdraw,
                          parseFloat(0),
                          parseFloat(0),
                        );


                      } else if (sScreenType === "01") {
                        setReq = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          sBatch,
                          this._PassDB.Unit,
                          "L30",
                          parseFloat(sReq),
                          parseFloat(0),
                          parseFloat(0),
                        );

                        // setReq = parseFloat(sMeterPlan);
                        setReq = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          sBatch,
                          "L30",
                          "LOB",
                          parseFloat(setReq),
                          parseFloat(sTemp),
                          parseFloat(0),
                        );


                        setWitdraw = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          sBatch,
                          this._PassDB.Unit,
                          "L30",
                          parseFloat(sWitdraw),
                          parseFloat(0),
                          parseFloat(0),
                        );

                        setWitdraw = await this.convertUom(
                          sMaterial,
                          this._PlantId,
                          sBatch,
                          "L30",
                          "LOB",
                          parseFloat(setWitdraw),
                          parseFloat(sTemp),
                          parseFloat(0),
                        );

                        if (parseFloat(sMeterAfter) > 0) {
                          setQty = parseFloat(sMeterAfter) - parseFloat(sMeterBefore);
                          if (sDL === "D/L") {

                            setQty = parseFloat(setQty) * 10;
                          } else if (sDL === "L") {
                            setQty = parseFloat(setQty);
                          }
                        }

                      }

                      result = parseFloat(setReq) - parseFloat(setWitdraw);

                      if (sNew && sNew === true) {

                        if (sType === "addMany" && sScreenType === "03") {
                          var objectArr = this.oBatchDialog.getModel("dialog").getProperty("/listItem");
                          var objectsRange = objectArr.slice(0, sIndex + 1);
                          if (sIndex === 0) {
                            if (parseFloat(objectsRange[0].MeterAfter) === 0) {
                              result = parseFloat(result);
                            } else {
                              result = parseFloat(result) - parseFloat(setQty);
                            }

                          } else {

                            var sum = objectsRange.reduce((acc, obj) => {
                              if (parseFloat(obj.MeterAfter) === 0) {
                                return acc; // Skip this object
                              } else {
                                return acc + parseFloat(obj.Actual); // Add the "Actual" value to the sum
                              }
                            }, 0);
                            setQty = sum;

                            result = parseFloat(result) - parseFloat(setQty);
                          }


                          return customFormat.FormatCurrency(result);

                        } else {
                          var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);


                          if (sScreenType === "03") {
                            if (parseFloat(getObject.MeterAfter) > 0) {
                              result = parseFloat(result) - parseFloat(setQty);

                            } else {

                            }
                            return customFormat.FormatCurrency(result);
                          } else if (sScreenType === "01") {

                            var VolumeObs = parseFloat(sMeterAfter) - parseFloat(sMeterBefore);

                            if (sDL === "D/L") {

                              setQty = parseFloat(VolumeObs) * 10;
                            } else if (sDL === "L") {
                              setQty = parseFloat(VolumeObs);
                            }
                            if (parseFloat(sMeterAfter) > 0) {
                              result = parseFloat(result) - parseFloat(setQty);

                            } else {
                              result = parseFloat(result);
                            }
                            return customFormat.FormatCurrency(result);
                          } else if (sScreenType === "02") {
                            result = parseFloat(result) - parseFloat(setQty);
                            return customFormat.FormatCurrency(result);
                          } else if (sScreenType === "04") {
                            result = parseFloat(result) - parseFloat(setQty);
                            return customFormat.FormatCurrency(result);
                          }
                        }

                      } {
                        return customFormat.FormatCurrency(result);
                      }

                    }.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: setVolOb,
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "VolumeObsDR":

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({

                  value: {
                    parts: [{ path: "GIBatch>/ComponentBom" }, { path: "GIBatch>/GI/RequirementQty" }, { path: "GIBatch>/GI/WithdrawalQty" }, { path: callFunction.formatPath("01", sType, "Unit") }, { path: callFunction.formatPath("01", sType, "Qty") }, { path: callFunction.formatPath("01", sType, "Actual") }, { value: sIndex }, { value: sType }, { path: callFunction.formatPath("01", sType, "ScreenType") }, { path: callFunction.formatPath("01", sType, "BOM") }, { path: "GIBatch>/planMassFlow" }, { path: callFunction.formatPath("01", sType, "Location") }, { path: callFunction.formatPath("01", sType, "Material") }, { path: callFunction.formatPath("01", sType, "Batch") }
                      , { path: callFunction.formatPath("01", sType, "temp") }, { path: callFunction.formatPath("01", sType, "Size") }, { path: callFunction.formatPath("01", sType, "BaseUnit") }, { path: callFunction.formatPath("01", sType, "Density") }],
                    formatter: async function (sComponent, sReq, sWitdraw, sUnit, sQty, sActual, sIndex, sType, sScreenType, sBom, sMassFlow, sLocation, sMaterial, sBatch, sNew, sSize, sBaseUnit, sDensity) {
                      var result = 0.000;
                      var setReq = parseFloat(sComponent.RequirementQty);
                      var setQty = parseFloat(sActual);
                      var setWitdraw = parseFloat(sComponent.WithdrawalQty);
                      var setBaseUnit = sBaseUnit;
                      var setDen = 0;
                      var setBatch = "";
                      if (sBaseUnit === "DR") {
                        setQty = parseFloat(sActual);
                        setBaseUnit = "KG"
                      } else if (sBaseUnit === "EA") {
                        setQty = parseFloat(sQty);
                      } else if (sBaseUnit === "L30") {
                        // setDen = sDensity;
                        setBatch = sBatch;
                        setQty = parseFloat(sQty);
                        // await this.convertUom(
                        //   sMaterial,
                        //   this._PlantId,
                        //   "",
                        //   this._PassDB.Unit,
                        //   setBaseUnit,
                        //   parseFloat(setQty),
                        //   parseFloat(0),
                        //   parseFloat(setDen),
                        // );
                      }
                      setReq = await this.convertUom(
                        sMaterial,
                        this._PlantId,
                        setBatch,
                        this._PassDB.Unit,
                        setBaseUnit,
                        parseFloat(setReq),
                        parseFloat(0),
                        parseFloat(setDen),
                      );

                      setWitdraw = await this.convertUom(
                        sMaterial,
                        this._PlantId,
                        setBatch,
                        this._PassDB.Unit,
                        setBaseUnit,
                        parseFloat(sWitdraw),
                        parseFloat(0),
                        parseFloat(setDen),
                      );

                      result = parseFloat(setReq) - parseFloat(setWitdraw);


                      if (sNew && sNew === true) {
                        if (sType === "addMany" && sScreenType === "03") {
                          var objectArr = this.oBatchDialog.getModel("dialog").getProperty("/listItem")
                          let objectsRange = objectArr.slice(0, sIndex + 1);


                          if (sIndex === 0) {
                            // if (parseFloat(objectsRange[0].MeterBefore) === 0 || parseFloat(objectsRange[0].MeterAfter) === 0) {
                            //   result = parseFloat(result);
                            // } else {
                            //   result = parseFloat(result) - parseFloat(setQty);
                            // }
                            if (sBaseUnit === "DR") {
                              result = parseFloat(result) - parseFloat(setQty);
                              result = result / parseFloat(sSize);

                            } else if (sBaseUnit === "EA" || sBaseUnit === "L30") {
                              result = parseFloat(result) - parseFloat(setQty);


                            }


                            return customFormat.FormatCurrency(result);

                          } else {

                            if (sBaseUnit === "DR") {
                              var sum = objectsRange.reduce((acc, obj) => {
                                if (parseFloat(obj.MeterAfter) === 0) {
                                  return acc; // Skip this object
                                } else {
                                  return acc + parseFloat(obj.Actual); // Add the "Actual" value to the sum
                                }
                              }, 0);
                              setQty = sum;

                              result = parseFloat(result) - parseFloat(setQty);
                              result = result / parseFloat(sSize);
                            } else if (sBaseUnit === "EA" || sBaseUnit === "L30") {
                              var sum = objectsRange.reduce((acc, obj) => {
                                if (parseFloat(obj.MeterBefore) === 0 && parseFloat(obj.MeterAfter) === 0) {
                                  return acc; // Skip this object
                                } else {
                                  return acc + parseFloat(obj.Qty); // Add the "Actual" value to the sum
                                }
                              }, 0);
                              setQty = sum;

                              result = parseFloat(result) - parseFloat(setQty);
                            }

                          }

                          return customFormat.FormatCurrency(result);
                        } else {
                          var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
                          if (parseFloat(getObject.MeterAfter) === 0) {
                            if (sBaseUnit === "DR") {
                              result = result / parseFloat(sSize)
                            } else if (sBaseUnit === "EA" || sBaseUnit === "L30") {
                              result = parseFloat(result);
                            }
                            return customFormat.FormatCurrency(result);
                          } else {
                            if (sBaseUnit === "DR") {
                              result = parseFloat(result) - parseFloat(setQty);
                              result = result / parseFloat(sSize)
                            } else if (sBaseUnit === "EA" || sBaseUnit === "L30") {

                              result = parseFloat(result) - parseFloat(setQty);
                            }
                            return customFormat.FormatCurrency(result);
                          }


                        }

                      } else {
                        if (sBaseUnit === "DR") {
                          result = parseFloat(result) - parseFloat(setQty)
                          result = parseFloat(result) / parseFloat(sSize)
                        } else {
                          result = parseFloat(result) - parseFloat(setQty)
                        }
                        return customFormat.FormatCurrency(result);
                      }
                    }.bind(this),
                  },

                  enabled: false,
                  description: { path: callFunction.formatPath("01", sType, "BaseUnit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "RemaiStock":
            var VisibleRemaiStock;
            // if (sType === "Edit") {
            //   VisibleRemaiStock = false;
            // } else {
            //   VisibleRemaiStock = true;
            // }

            result = new FormElement({
              visible: true,
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  // planMeter: "",
                  // planMeterUnit: "",
                  value: {
                    parts: [callFunction.formatPath("01", sType, "ScreenType"), callFunction.formatPath("01", sType, "Batch"), callFunction.formatPath("01", sType, "Location"), callFunction.formatPath("01", sType, "Actual"), callFunction.formatPath("01", sType, "OnHand"), callFunction.formatPath("01", sType, "UseQty"), callFunction.formatPath("01", sType, "Qty")
                      , callFunction.formatPath("01", sType, "ConvertQty"), callFunction.formatPath("01", sType, "EmptyTank"), callFunction.formatPath("01", sType, "Unit"), { value: false }, callFunction.formatPath("01", sType, "RemainStock"), callFunction.formatPath("01", sType, "RemainStockParrallel"), { value: true }, { value: sIndex }, { value: sType }
                    ],
                    formatter: this.remaintainStock.bind(this)
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: { path: callFunction.formatPath("01", sType, "Unit") },
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "remainingParallel":
            var VisibleRemaiStock;
            // if (sType === "Edit") {
            //   VisibleRemaiStock = false;
            // } else {
            //   VisibleRemaiStock = true;
            // }

            result = new FormElement({
              visible: true,
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  // planMeter: "",
                  // planMeterUnit: "",
                  // sScreenType, sBatch, sLocation, sActual, sTank, sUnit, sParallel, sRemainParrallel, sDisplay, sIndex, sType
                  value: {
                    parts: [callFunction.formatPath("01", sType, "ScreenType"), callFunction.formatPath("01", sType, "Batch"), callFunction.formatPath("01", sType, "Location"), callFunction.formatPath("01", sType, "Actual"), callFunction.formatPath("01", sType, "EmptyTank"), callFunction.formatPath("01", sType, "Unit"), callFunction.formatPath("01", sType, "RemainStockParrallel"), callFunction.formatPath("01", sType, "GainLoss"), { value: sIndex }, { value: sType }
                    ],
                    formatter: this.remaintainParallel.bind(this)
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: "KG",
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
                  selectedKey: { path: callFunction.formatPath("01", sType, "DL") },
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
                    path: callFunction.formatPath("01", sType, "EmptyTank"),
                  },
                  select: function (oEvent) {
                    this.onSelectEmptyTank(oEvent, 'EmptyTank', sType, sIndex);
                  }.bind(this),
                  // fieldWidth: "60%",
                  layoutData: new GridData({
                    // hSpacing: 0,
                    span: "XL1 L2 M2 S7",
                  }),
                }),
                new sap.m.ObjectStatus({
                  text: {
                    parts: [
                      {
                        path: callFunction.formatPath("01", sType, "EmptyTank"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Actual"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "NetQty"),
                      },

                    ],
                    formatter: this._setStatusText.bind(this),
                  },
                  state: {
                    parts: [
                      {
                        path: callFunction.formatPath("01", sType, "EmptyTank"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "Actual"),
                      },
                      {
                        path: callFunction.formatPath("01", sType, "NetQty"),
                      },

                    ],
                    formatter: this._setStatusColor.bind(this),
                  },
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S3",
                  }),
                })
              ],
            });
            break;
          case "FullTank":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              visible: {
                parts: [{ value: sIndex }, { value: sType }],
                formatter: function (sIndex, sType) {


                  if (sType === "addMany") {

                    return true

                  } else {
                    return false

                  }
                }.bind(this),
              },
              fields: [
                new sap.m.CheckBox({
                  selected: {
                    path: callFunction.formatPath("01", sType, "FullTank"),
                  },
                  select: function (oEvent) {
                    this.onSelectEmptyTank(oEvent, 'FullTank', sType, sIndex);
                  }.bind(this),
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
                    value: "ConvertQty",
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Qty"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Actual"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertQty"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelQty"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "BaseUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    value: sIndex,
                  },
                  {
                    value: sType,
                  },
                ],
                formatter: this.visibleConvert.bind(this),
                // formatter: this.calculateConvert.bind(this),
              },
              liveChange: function (oEvent) {
                this.onChange(oEvent, 'ConvertQty', sType, sIndex);
              }.bind(this),
              change: function (oEvent) {
                this.onSubmit(oEvent, 'ConvertQty', sType, sIndex);
              }.bind(this),
              //  this.onChange.bind(this),
              // valueLiveUpdate: true,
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
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
                  },
                ], formatter: this.visibleFieldInput.bind(this)
              },
            });

            var convertSelect = new sap.m.Select({
              layoutData: new GridData({
                span: "XL1 L2 M2 S4",
              }),
              selectedKey: {
                // path: this.formatPath(sType, "ConvertUnit")
                parts: [
                  { value: "ConvertQty" },
                  { path: callFunction.formatPath("01", sType, "ConvertUnit") },
                  { path: callFunction.formatPath("01", sType, "ParallelUoM") },
                  { path: callFunction.formatPath("01", sType, "CWM") },
                  { path: callFunction.formatPath("01", sType, "ScreenType") },
                  { path: callFunction.formatPath("01", sType, "Unit") },
                  { path: callFunction.formatPath("01", sType, "BaseUnit") },
                ],
                formatter: this._setUnitUom.bind(this),
              },
              change: function (oEvent) {
                this.onSelectUom(oEvent, 'ConvertQty', sType, sIndex);
              }.bind(this),
              items: {
                path: "GIBatch>/unitList",
                template: new sap.ui.core.Item({
                  key: "{GIBatch>UoM}",
                  text: "{GIBatch>UoM}",
                }),
              },

            });

            if (this._detectScreenType() === "03") {
              convertInput.bindProperty("description", {
                path: callFunction.formatPath("01", sType, "BaseUnit"),
              });
              convertInput.setFieldWidth("60%");
              setFieldConvert.push(convertInput);
            } else if (this._detectScreenType() === "01") {
              convertInput.bindProperty("description", {
                parts: [
                  { value: "ConvertQty" },
                  { path: callFunction.formatPath("01", sType, "ConvertUnit") },
                  { path: callFunction.formatPath("01", sType, "ParallelUoM") },
                  { path: callFunction.formatPath("01", sType, "CWM") },
                  { path: callFunction.formatPath("01", sType, "ScreenType") },
                  { path: callFunction.formatPath("01", sType, "Unit") },
                  { path: callFunction.formatPath("01", sType, "BaseUnit") },
                ],
                formatter: this._setUnitUom.bind(this),
              });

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
              visible: {
                parts: [
                  {
                    value: "ConvertQty",
                  },
                  {
                    value: "Visible",
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              }
            });
            break;
          case "ParallelQty":
            var setFieldConvert = [];
            var visibleParallel = oContext.ParallelUoM.length != 0;

            var convertInput = new Input({
              value: {
                path: callFunction.formatPath("01", sType, "ParallelQty"), type: 'sap.ui.model.type.Float',
                formatOptions: customFormat.formatComma()
                // constraints: customFormat.formatConstraint()
                // formatter: this.visibleConvert.bind(this),
              },
              liveChange: function (oEvent) {
                this.onChange(oEvent, 'ParallelQty', sType, sIndex);
              }.bind(this),
              change: function (oEvent) {
                this.onSubmit(oEvent, 'ParallelQty', sType, sIndex);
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
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
            });

            if (this._detectScreenType() === "03") {
              convertInput.bindProperty("description", {
                path: callFunction.formatPath("01", sType, "BaseUnit"),
              });
              convertInput.setFieldWidth("60%");
              setFieldConvert.push(convertInput);
            } else {
              // convertInput.setEnabled(visibleParallel)
              convertInput.bindProperty("description", {
                path: callFunction.formatPath("01", sType, "ParallelUoM"),
              });
              convertInput.setFieldWidth("60%");
              setFieldConvert.push(convertInput);
            }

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
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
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
                  selectedKey: { path: callFunction.formatPath("01", sType, "ReasonMvt") },
                  items: {
                    path: "GIBatch>/ReasonMovement",
                    template: new sap.ui.core.Item({
                      key: "{GIBatch>ReasonMvt}",
                      text: "{GIBatch>ReasonMvtDesc}",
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
                    path: callFunction.formatPath("01", sType, "ScreenType"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "SelectUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "Unit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ParallelUoM"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "ConvertUnit"),
                  },
                  {
                    path: callFunction.formatPath("01", sType, "CWM"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: [
                new sap.m.RadioButtonGroup({
                  selectedIndex: {
                    parts: [{ path: callFunction.formatPath("01", sType, "Unit") },
                    { path: callFunction.formatPath("01", sType, "ConvertUnit") },
                    { path: callFunction.formatPath("01", sType, "ParallelUoM") },
                    { path: callFunction.formatPath("01", sType, "SelectUnit") }],
                    formatter: this.setSelectUnit.bind(this),
                  },
                  select: function (oEvent) {
                    this.onSelectUnit(oEvent, 'SelectUnit', sType, sIndex);
                  }.bind(this),
                  columns: 1,
                  buttons: [
                    new sap.m.RadioButton({
                      text: { path: callFunction.formatPath("01", sType, "Unit") },
                    }),
                    new sap.m.RadioButton({
                      text: {
                        path: callFunction.formatPath("01", sType, "ConvertUnit")
                      },
                      visible: {
                        parts: [
                          { value: "ConvertUnit" },
                          { path: callFunction.formatPath("01", sType, "ConvertUnit") },
                          { path: callFunction.formatPath("01", sType, "CWM") },
                          { path: callFunction.formatPath("01", sType, "ScreenType") },
                          { path: callFunction.formatPath("01", sType, "Unit") },
                          { path: callFunction.formatPath("01", sType, "BaseUnit") },
                        ],
                        formatter: this._setUnitConvert.bind(this),
                      }
                    }),
                    new sap.m.RadioButton({
                      text: {
                        path: callFunction.formatPath("01", sType, "ParallelUoM")
                      },
                      visible: {
                        parts: [
                          { value: "ParallelUoM" },
                          { path: callFunction.formatPath("01", sType, "ParallelUoM") },
                          { path: callFunction.formatPath("01", sType, "CWM") },
                          { path: callFunction.formatPath("01", sType, "ScreenType") },
                          { path: callFunction.formatPath("01", sType, "Unit") },
                          { path: callFunction.formatPath("01", sType, "BaseUnit") },
                        ],
                        formatter: this._setUnitConvert.bind(this),
                      }
                    }),
                    // new sap.m.RadioButton({
                    //   text: {
                    //     parts: [
                    //       { value: "SelectUnit" },
                    //       { path: callFunction.formatPath("01", sType, "ConvertUnit") },
                    //       { path: callFunction.formatPath("01", sType, "ParallelUoM") },
                    //       { path: callFunction.formatPath("01", sType, "CWM") },
                    //       { path: callFunction.formatPath("01", sType, "ScreenType") },
                    //       { path: callFunction.formatPath("01", sType, "Unit") },
                    //       { path: callFunction.formatPath("01", sType, "BaseUnit") },
                    //     ],
                    //     formatter: this._setUnitUom.bind(this),
                    //   }
                    // }),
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
        if (sProperty === "Qty") {
          if (sUse === "Enabled") {

            if (sSelectUnit === sUnit) {
              result = true
            } else {
              result = false
            }
          } else if (sUse === "Visible") {
            if (sScreenType === "03" || sScreenType === "02") {
              return false
            } else if (sScreenType === "04") {
              return true
            }
          }

        } else if (sProperty === "ConvertQty") {

          if (sUse === "Enabled") {
            if (sScreenType === "04") {
              if (sSelectUnit === sConvertUnit) {
                result = true
              } else {
                result = false
              }
            } else {
              result = false
            }

          } else if (sUse === "Visible") {
            //sScreenType === "04" || 
            if (sScreenType === "01") {
              if (sCWM === true && sParallelUoM === "KG") {
                result = false
              }
              if (sCWM === false && sConvertUnit.length > 0) {
                result = true;
              } else {
                result = false;
              }
            } else if (sScreenType === "03" || sScreenType === "02") {
              result = true
            } else if (sScreenType === "04") {
              result = true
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
            //sScreenType === "04" 
            if (sScreenType === "01") {
              if (sCWM === true && sParallelUoM === "KG") {
                result = true
              } else {
                result = false
              }
              // if (sCWM === false && sConvertUnit.length > 0) {
              //   result = false;
              // } else {
              //   result = false;
              // }
            } else if (sScreenType === "03" || sScreenType === "02") {
              result = false;
              // result = false
            } else if (sScreenType === "04") {
              if (sCWM === true) {
                result = true;
              } else {
                result = false;
              }
            }
          }

        } else if (sProperty === "SelectUnit") {
          if (sUse === "Visible") {
            if (sScreenType === "04") {
              if (sCWM === true && sParallelUoM === "KG") {
                result = true;
              } else {
                if (sCWM === false && sConvertUnit.length > 0) {
                  result = true;
                } else {
                  //  result = false;
                  result = true;
                }
              }


            }
            // if (sConvertUnit && sConvertUnit.length === 0) {
            //   result = true
            // } else {
            //   result = false
            // }
          }

        }
        return result;
      },
      onSelectUnit: async function (oEvent, sProperty, sType, sIndex) {
        let setDQty = 0.000;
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
        if (sType === "addNew" && this._detectScreenType() === "04") {
          if (this._ListPO.OrderType === "FL01" || this._ListPO.OrderType === "RW01") {
            //F*
            if (this._PassDB.MRPController === "P01" || this._PassDB.MRPController === "S01" || this._PassDB.MRPController.startsWith("F")) {
              setDQty = await this.getDefaultQty(this._PassDB, "Package", batchDialogModel.getProperty("/SelectUnit"));
              this._checkFilling = true;
            } else if (this._PassDB.MRPController.startsWith("I") || this._PassDB.MRPController.startsWith("R")) {
              setDQty = await this.getDefaultQty(this._PassDB, "Blend", batchDialogModel.getProperty("/SelectUnit"));
              this._checkFilling = true;

            }
          }
          if (getSelectedIndex === 0) {
            batchDialogModel.setProperty("/Qty", setDQty);
            batchDialogModel.setProperty("/ConvertQty", 0.000);
            this._PassValueToCalConvert(getObj, 0, "addNew");
          } else {
            if (getObj.CWM === true && getText === "KG") {

            } else {
              batchDialogModel.setProperty("/Qty", 0.000);
              batchDialogModel.setProperty("/ConvertQty", setDQty);
              this._PassValueToCalConvert(getObj, 0, "addNew");
            }
          }
        }
      },
      setSelectUnit: function (sUnit, sConvertUnit, sParallelUoM, sSelectUnit) {
        if (sSelectUnit === sUnit) {
          return 0
        } else if (sSelectUnit === sConvertUnit) {
          return 1
        } else if (sSelectUnit === sParallelUoM) {
          return 2
        }
        // var setLoop = [sUnit,sConvertUnit,sParallelUoM]
        // if (setLoop.includes(val) && val === sSelectUnit) {

        // }else{

        // }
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

      },
      _setUnitUom: function (sType, sConvertUnit, sParallelUoM, sCWM, sScreenType, sUnit, sBaseUnit) {
        var result;
        if (sScreenType === "03") {
          console.log(sScreenType)

          if (sType === "Actual") {


            if (sCWM === true && sParallelUoM === "KG") {
              result = sParallelUoM

            } else {
              result = sConvertUnit;
              // if(sUnit === "KG"){
              //    result = sUnit;
              // }else{
              // }

            }
          } else if (sType === "ConvertQty") {
            result = sBaseUnit;
          }
        } else if (sScreenType === "02") {
          if (sType === "Actual") {
            if (sCWM === true && sParallelUoM === "KG") {
              result = sParallelUoM

            } else {
              result = sConvertUnit

            }
          } else if (sType === "ConvertQty") {
            result = sUnit;
          }
        }
        else if (sScreenType === "01") {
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
        } else if (sScreenType === "04") {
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
        }
        return result;
      },
      visibleConvert: function (sType, sQty, sActual, sConvertQty, sParallelQty, sCWM, sUnit, sBaseUnit, sConvertUnit, sParallelUoM, sScreenType) {
        var result = "0.000";
        if (sScreenType === "04" || sScreenType === "01") {
          if (sType === "ConvertQty") {

            result = sConvertQty
          } else if (sType === "ParallelQty") {
            if (sCWM === true && sParallelUoM === "KG") {
              result = sParallelQty
            }
          }
        } else if (sScreenType === "03" || sScreenType === "02") {

          if (sType === "Actual") {
            result = sParallelQty;
          } else if (sType === "ConvertQty") {

            result = sQty;
          }

        }
        return customFormat.FormatCurrency(result);
      },
      selectReasonMovent: function (sReason) {
        if (sReason) {
          if (sReason.length > 0) {
            return true
          } else {
            return false
          }
        }
      },
      enabledSampling: function (sReason) {
        if (sReason) {
          if (sReason.length > 0) {
            return true
          } else {
            return false
          }
        } else {
          return false
        }
      },
      formatEnableQty: function (sScreenType) {
        if (sScreenType === "03") {
          return false
        } else {
          return true
        }
      },
      selectReasonMvt: function (oEvent) {

        var getSelect = oEvent.getSource().getSelected();
        var batchDialogModel = this.oBatchDialog.getModel();
        if (getSelect === true) {
          var oModel = this.getView().getModel("GIBatch");
          var getReason = oModel.getProperty("/ReasonMovement")[0];
          batchDialogModel.setProperty("/ReasonMvt", getReason.ReasonMvt);
          // batchDialogModel.setProperty("/ReasonMvtDesc",getReason.ReasonMvtDesc); 
          batchDialogModel.setProperty("/Qty", "0.000");
          batchDialogModel.setProperty("/ParallelQty", "0.000");
          batchDialogModel.setProperty("/ConvertQty", "0.000");
        } else {
          batchDialogModel.setProperty("/ReasonMvt", "");
          batchDialogModel.setProperty("/SamplingQty", "0.000");
          // batchDialogModel.setProperty("/SamplingUnit","")
        }
      },
      onChange: async function (oEvent, sProperty, sType, sIndex) {

        var oSourec = oEvent.getSource();
        var getModel = this.oBatchDialog.getModel("dialog");

        var inputControl = oEvent.getSource();
        var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);

        var cleanedStr = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var sNewValue = parseFloat(cleanedStr);
        var detectDecimal = !Number.isInteger(sNewValue);
        // inputControl.setValue(sNewValue)
        if (getObject.ScreenType === "01") {
          if (sProperty === "MeterBefore") {
            this._BeforeControl = oEvent.getSource();
            if (detectDecimal == true) {
              inputControl.setValueStateText("ห้ามใส่เลขทศนิยม");
              inputControl.setValueState("Error");
            } else {
              // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterBefore", sNewValue);
              if (parseFloat(getObject.MeterAfter) > sNewValue) {
                // this._PassValueToCalConvert(getObject, sIndex, sType);
                inputControl.setValueState("None");
                if (this._AfterControl) {
                  this._AfterControl.setValueState("None");
                }
              } else {
                inputControl.setValueStateText(
                  "Before Used ต้องน้อยกว่า After Used"
                );
                inputControl.setValueState("Error");
              }
            }
          } else if (sProperty === "MeterAfter") {
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterAfter", sNewValue);
            this._AfterControl = oEvent.getSource();
            if (detectDecimal === true) {
              // batchDialogModel.setProperty("/MeterAfter", sNewValue);
              inputControl.setValueStateText("ห้ามใส่เลขทศนิยม");
              inputControl.setValueState("Error");
            } else {

              if (parseFloat(getObject.MeterBefore) < sNewValue) {
                // this._PassValueToCalConvert(getObject, sIndex, sType)
                // batchDialogModel.setProperty("/MeterAfter", sNewValue);
                inputControl.setValueState("None");
                if (this._BeforeControl) {
                  this._BeforeControl.setValueState("None");
                }
              } else {
                // batchDialogModel.setProperty("/MeterAfter", sNewValue);
                inputControl.setValueStateText(
                  "After Used ต้องมากกว่า Before Used"
                );
                inputControl.setValueState("Error");
              }
            }
          } else if (sProperty === "Temperature") {
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Temperature", sNewValue);
            // batchDialogModel.setProperty("/Temperature", sNewValue);
          }
          // this.calculateQtyL30(getObject);
        } else if (getObject.ScreenType === "02") {
          if (sProperty === "MeterBefore") {
            this._BeforeControl = oEvent.getSource();
            // batchDialogModel.setProperty("/MeterBefore", sNewValue);
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterBefore", sNewValue);
            if (parseFloat(getObject.MeterAfter) >= sNewValue) {
              // this._PassValueToCalConvert(getObject, sIndex, sType)
              // this._PassValueToCalConvert(getObj, sIndex, sType)
              inputControl.setValueState("None");
              if (this._AfterControl) {
                this._AfterControl.setValueState("None");
              }
            } else {
              // batchDialogModel.setProperty("/MeterBefore", sNewValue);
              inputControl.setValueStateText(
                "Before Used ต้องน้อยกว่า After Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (sProperty === "MeterAfter") {
            this._AfterControl = oEvent.getSource();
            // batchDialogModel.setProperty("/MeterAfter", sNewValue);
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterAfter", sNewValue);
            if (parseFloat(getObject.MeterBefore) <= sNewValue) {
              // this._PassValueToCalConvert(getObject, sIndex, sType)
              // this._PassValueToCalConvert(getObj, sIndex, sType)
              inputControl.setValueState("None");
              if (this._BeforeControl) {
                this._BeforeControl.setValueState("None");
              }
            } else {
              inputControl.setValueStateText(
                "After Used ต้องมากกว่า Before Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (sProperty === "Qty") {

            // getObject.MeterBefore
            // batchDialogModel.setProperty("/Qty", sNewValue);
          }
        } else if (getObject.ScreenType === "03") {
          if (sProperty === "MeterBefore") {
            this._BeforeControl = oEvent.getSource();
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterBefore", sNewValue);
            // if (getModel) {
            //   batchDialogModel.setProperty(sPath + "/MeterBefore", sNewValue);
            // } else {
            //   batchDialogModel.setProperty("/MeterBefore", sNewValue);
            // }
            if (parseFloat(getObject.MeterAfter) < sNewValue) {
              // this._PassValueToCalConvert(getObject, sIndex, sType)
              inputControl.setValueState("None");
              if (this._AfterControl) {
                this._AfterControl.setValueState("None");
              }
            } else {
              inputControl.setValueStateText(
                "Before Used ต้องมากกว่า After Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (sProperty === "MeterAfter") {
            this._AfterControl = oEvent.getSource();
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterAfter", sNewValue);
            // if (getModel) {
            //   batchDialogModel.setProperty(sPath + "/MeterAfter", sNewValue);
            // } else {
            //   batchDialogModel.setProperty("/MeterAfter", sNewValue);
            // }
            if (parseFloat(getObject.MeterBefore) > sNewValue) {
              // this._PassValueToCalConvert(getObject, sIndex, sType)
              inputControl.setValueState("None");
              if (this._BeforeControl) {
                this._BeforeControl.setValueState("None");
              }
            } else {
              inputControl.setValueStateText(
                "After Used ต้องน้อยกว่า Before Used"
              );
              inputControl.setValueState("Error");
            }
          } else if (sProperty === "Qty") {
            // batchDialogModel.setProperty("/ConvertQty", sNewValue);
          }
        } else if (getObject.ScreenType === "04") {
          var setQty;
          setQty = sNewValue;
          if (sProperty === "Qty") {
            if (getObject.Unit === "PC") {
              // setQty = parseInt(sNewValue);
            }
            // batchDialogModel.setProperty("/Qty", setQty);
          } else if (sProperty === "ConvertQty") {
            // batchDialogModel.setProperty("/Qty", "0.000");
            // batchDialogModel.setProperty("/ConvertQty", setQty);
            // this._PassValueToCalConvert(getObj, sIndex, sType)

          } else if (sProperty === "ParallelQty") {
            // batchDialogModel.setProperty("/Qty", "0.000");
            // batchDialogModel.setProperty("/ParallelQty", setQty);
            // this._PassValueToCalConvert(getObj, sIndex, sType)
          }
          // this._PassValueToCalConvert(getObj, sIndex, sType)

        }
      },

      onSubmit: function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();

        var cleanedStr = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var sNewValue;

        if (sProperty === "Temperature") {
          sNewValue = parseFloat(cleanedStr).toFixed(2);
        } else {
          sNewValue = parseFloat(cleanedStr).toFixed(3);
        }
        if (isNaN(sNewValue)) {
          sNewValue = 0.000;
        } else {
          sNewValue = sNewValue;
        }
        var oBindingContext, BatchObj;
        inputControl.setValue(sNewValue)
        var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex);
        if (getObject.ScreenType === "04") {
          var setQty;
          setQty = sNewValue;
          if (sProperty === "Qty") {
            if (getObject.Unit === "PC") {
              setQty = parseInt(sNewValue);
            }
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType)

          } else if (sProperty === "ConvertQty") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType);
          } else if (sProperty === "ParallelQty") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "ConvertQty", setQty);
            this._PassValueToCalConvert(getObject, sIndex, sType);
          }
        } else if (getObject.ScreenType === "01") {
          if (sProperty === "MeterBefore") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterBefore", sNewValue);
            this._PassValueToCalConvert(getObject, sIndex, sType)
          } else if (sProperty === "MeterAfter") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterAfter", sNewValue);
            this._PassValueToCalConvert(getObject, sIndex, sType)

          } else if (sProperty === "Temperature") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Temperature", sNewValue);
          }
          // this.calculateQtyL30(batchDialogModel.getObject("/"));

        } else if (getObject.ScreenType === "02") {
          if (sProperty === "MeterBefore") {
            sNewValue = parseFloat(cleanedStr).toFixed(2);
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterBefore", sNewValue);
            this._PassValueToCalConvert(getObject, sIndex, sType)

          } else if (sProperty === "MeterAfter") {
            sNewValue = parseFloat(cleanedStr).toFixed(2);
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterAfter", sNewValue);
            this._PassValueToCalConvert(getObject, sIndex, sType)

          } else if (sProperty === "Qty") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", setQty);
          }
        } else if (getObject.ScreenType === "03") {
          if (sProperty === "MeterBefore") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterBefore", sNewValue);
            this._PassValueToCalConvert(getObject, sIndex, sType)

          } else if (sProperty === "MeterAfter") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "MeterAfter", sNewValue);
            this._PassValueToCalConvert(getObject, sIndex, sType);

          } else if (sProperty === "Qty") {
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Qty", setQty);
          } else if (sProperty === "UseQty") {
            // 
            callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "UseQty", sNewValue);
            this._PassValueToCalConvert(getObject, sIndex, sType)
          }
        }
      },
      _TimeOutToCalConvert: async function (sGetObj, sIndex, sType) {
        return new Promise((resolve) => {
          setTimeout(() => {
            this.calculateConvert(sGetObj.ConvertUnit,
              sGetObj.ParallelUoM,
              sGetObj.Qty,
              sGetObj.Actual,
              sGetObj.ParallelQty,
              sGetObj.ConvertQty,
              sGetObj.CWM,
              sGetObj.OnHand,
              sGetObj.UseQty,
              sGetObj.EmptyTank,
              sGetObj.FullTank,
              sGetObj.Unit,
              sGetObj.BaseUnit,
              sGetObj.Material,
              sGetObj.Plant,
              sGetObj.Batch,
              sGetObj.Location,
              sGetObj.Density,
              sGetObj.Temperature,
              sGetObj.ScreenType,
              sGetObj.SelectUnit,
              sGetObj.RefItem,
              sGetObj.RemainStock,
              sGetObj.RemainStockParrallel,
              sGetObj.NetQty,
              sIndex,
              sType);
            resolve();
          }, 2000); // 1 second delay
        });
      },
      _PassValueToCalConvert: async function (sGetObj, sIndex, sType) {
        this.calculateConvert(sGetObj.ConvertUnit,
          sGetObj.ParallelUoM,
          sGetObj.Qty,
          sGetObj.Actual,
          sGetObj.ParallelQty,
          sGetObj.ConvertQty,
          sGetObj.CWM,
          sGetObj.OnHand,
          sGetObj.UseQty,
          sGetObj.EmptyTank,
          sGetObj.FullTank,
          sGetObj.Unit,
          sGetObj.BaseUnit,
          sGetObj.Material,
          sGetObj.Plant,
          sGetObj.Batch,
          sGetObj.Location,
          sGetObj.Density,
          sGetObj.Temperature,
          sGetObj.ScreenType,
          sGetObj.SelectUnit,
          sGetObj.RefItem,
          sGetObj.RemainStock,
          sGetObj.RemainStockParrallel,
          sGetObj.NetQty,
          sIndex,
          sType);
      },
      onChangeSampling: function (oEvent) {
        // this._PassValueToCalConvert(getObj, sIndex, sType)
        // 
        var sNewValue = oEvent.getParameter("value");
        var parentForm = oEvent.getSource().getParent().getParent().getParent();
        var batchDialogModel = this.oBatchDialog.getModel();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        batchDialogModel.setProperty("/SamplingQty", sNewValue);

        batchDialogModel.setProperty("/Qty", sNewValue);
        // 
      },
      samplingSelect: function (oEvent) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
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
      onSelectEmptyTank: function (oEvent, sProperty, sType, sIndex) {
        var getObject = callFunction.getDataModel(this.oBatchDialog, sType, sIndex)

        this._PassValueToCalConvert(getObject, sIndex, sType);
      },
      onSelectUom: function (oEvent, sType, sIndex) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();
        var batchDialogModel = this.oBatchDialog.getModel();
        var getObject = batchDialogModel.getObject("/")

        if (getObject.ScreenType === "02") {
          if (sType === "ConvertQty") {
            batchDialogModel.setProperty("/Unit", selectKey);


            this._PassValueToCalConvert(getObject, sIndex, sType)
          } else if (sType === "Qty") {
            if (getObject.CWM === true && selectKey === "KG") {
              batchDialogModel.setProperty("/ParallelUoM", selectKey);
              batchDialogModel.setProperty("/ConvertUnit", "");
            } else {
              batchDialogModel.setProperty("/ConvertUnit", selectKey);
              batchDialogModel.setProperty("/ParallelUoM", "");
            }
            this._PassValueToCalConvert(getObject, sIndex, sType)
          }

        } else if (getObject.ScreenType === "03") {
        } else if (getObject.ScreenType === "04") {
          if (sType === "ConvertQty") {
            batchDialogModel.setProperty("/ConvertUnit", selectKey);
            if (getObject.CWM === true && selectKey === "KG") {
              // batchDialogModel.setProperty("/ParallelUoM", selectKey);
              // batchDialogModel.setProperty("/ConvertUnit", "");
            } else {

              // batchDialogModel.setProperty("/ParallelUoM", "");
            }
            this._PassValueToCalConvert(getObject, sIndex, sType)

          }
          else {

            // batchDialogModel.setProperty("/Unit", selectKey);

            // if(getObject.CWM === true && getObject.selectKey === "KG"){
            //   batchDialogModel.setProperty("/ParallelUoM", selectKey);
            // }
          }
        }
      },

      convertUom: async function (
        sPoCode,
        sPlant,
        sBatch,
        sUnitIn,
        sUnitOut,
        sQty,
        sTemp,
        sDen
      ) {

        if (sUnitIn && sUnitOut) {
          if (parseFloat(sQty) > 0) {
            // var encodesBatch = encodeURIComponent(sBatch);
            var encodedsQty = encodeURIComponent(sQty + "m");

            var TempDegree = encodeURIComponent(sTemp + "m");
            var Den = encodeURIComponent(sDen + "m");

            try {
              var getConvertQty = new Promise((resolve, reject) => {
                var setPath =
                  "/ConvertUoMSet(ProductCode='" +
                  encodeURIComponent(sPoCode) +
                  "',Plant='" +
                  encodeURIComponent(sPlant) +
                  "',Batch='" +
                  encodeURIComponent(sBatch) +
                  "',UoMIn='" +
                  encodeURIComponent(sUnitIn) +
                  "',UoMOut='" +
                  encodeURIComponent(sUnitOut) +
                  "',QuantityIn=" +
                  encodedsQty +
                  ",TempDegree=" +
                  TempDegree +
                  ",Density=" +
                  Den +
                  ",DenDV=" +
                  this._checkDA +
                  ")";

                this._oModel.read(setPath, {
                  method: "GET",
                  success: (oData) => {
                    console.log(oData);
                    resolve(oData.QuantityOut);
                  },
                  error: (oError) => {

                    console.error(oError);
                    reject(0);
                  },
                });
              });
              var result = await getConvertQty;
              return result;
            } catch (oError) {
              return 0;
            }

          } else {
            return 0;
          }
        }

      },
      onValueHelpProductCode: function (oEvent) {
        var sInputValue = oEvent.getSource().getValue();
        this._ProductCodeDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },

      onValueHelpStorage: function (oEvent, sType) {
        //mapperson
        var Material;
        if (sType === "addMany") {
          this.HelpAddNew = oEvent
            .getSource()
            .getParent()
            .getBindingContext("dialog");

          Material = this.HelpAddNew.getProperty(
            this.HelpAddNew.sPath + "/Material"
          );
        } else {
          var batchDialogModel = this.oBatchDialog.getModel();
          Material = batchDialogModel.getProperty("/Material");
          this.HelpAddNew = "";
        }
        // this.setStroageLocate = oEvent.getSource();
        var oFilter = [];
        // if (this.CheckMapSloc === true) {

        // } else {

        // }

        oFilter.push(
          new Filter("ProductCode", FilterOperator.Contains, Material)
        );
        oFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"));

        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpBatchNo: function (oEvent, sType) {
        var Location, Material;


        var getCheckBatch;
        if (sType === "addMany") {
          this.HelpAddNew = oEvent.getSource().getParent().getBindingContext("dialog");

          getCheckBatch = oEvent.getSource().getParent().getFields()[1].getSelected();
          Material = this.HelpAddNew.getProperty(
            this.HelpAddNew.sPath + "/Material"
          );
          Location = this.HelpAddNew.getProperty(
            this.HelpAddNew.sPath + "/Location"
          );
        } else {
          getCheckBatch = this._FormElement(this.oBatchDialog.getContent()[0], 0, 2, 1).getSelected();
          var batchDialogModel = this.oBatchDialog.getModel();
          Material = batchDialogModel.getProperty("/Material");
          Location = batchDialogModel.getProperty("/Location");
          this.HelpAddNew = "";
        }
        if (getCheckBatch === true) {
          Material = this._parts[0] + "-" + this._parts[1];
        }
        var oFilter = [];
        if (Location) {
          oFilter.push(
            new Filter("StorageLocation", FilterOperator.Contains, Location)
          );
        }
        oFilter.push(
          new Filter("ProductCode", FilterOperator.Contains, Material)
        );
        oFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"));

        var sInputValue = oEvent.getSource().getValue();

        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {

        var sValue = oEvent.getParameter("value");
        var Material;
        var getCheckBatch;
        if (this.HelpAddNew) {
          var helpModel = this.HelpAddNew.getModel("");
          var getIndex = this.HelpAddNew.sPath.match(/\d+/)[0];
          var getContentDialog = this.oBatchDialog.getContent()[0].getItems()[getIndex].getContent()[0].getContent()[0];
          getCheckBatch = this._FormElement(getContentDialog, 0, 2, 1).getSelected();
          // getCheckBatch = this._FormElement(getContentDialog.getContent()[0], 0, 2, 1).getSelected();
          // getCheckBatch = this.HelpAddNew.getFields()[1].getSelected();
          // this.oBatchDialog.getContent()[0].getItems[0].getContent()[0], 0, 2, 1).getSelected()
          // 
          Material = helpModel.getProperty(this.HelpAddNew.sPath + "/Material");
        } else {
          getCheckBatch = this._FormElement(this.oBatchDialog.getContent()[0], 0, 2, 1).getSelected();
          var batchDialogModel = this.oBatchDialog.getModel();
          Material = batchDialogModel.getProperty("/Material");
        }

        if (getCheckBatch === true) {
          Material = this._parts[0] + "-" + this._parts[1];
        }

        var MaterialFilter = [];
        var oFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(new Filter("Description", FilterOperator.Contains, sValue))
          oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
          MaterialFilter.push(new Filter("ProductCode", FilterOperator.EQ, Material))
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue))
          oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
          oFilter.push(new Filter("Description", FilterOperator.Contains, sValue));
          MaterialFilter.push(new Filter("ProductCode", FilterOperator.EQ, Material))
          MaterialFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"))

        } else if (oDailogName == "Code") {
          oFilter.push(new Filter("ProductDesc", FilterOperator.Contains, sValue));
          oFilter.push(new Filter("ProductCode", FilterOperator.Contains, sValue));
        }
        MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(MaterialFilter, true);
      },
      checkDuppicateComponent: async function (sMat) {

        var filterComponent = [
          new Filter("ProductionOrder", "EQ", this._POId),
        ];

        var getComponent = await this.fetchOdata("ComponentListReserSet", filterComponent);
        var filteredComponent = getComponent.results.filter(
          (product) => product.ProductCode === sMat && product.OrderItem === "0000"
        );

        return filteredComponent;
      },

      _getUpdateStruture: async function (sDailogName, sSetType, sSetPath, sGetObj, sSelected) {
        var oModel = this.getView().getModel("GIBatch");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var UnitList = oModel.getProperty("/unitList");
        var getModel = callFunction.getDataModel(this.oBatchDialog, sSetType, sSetPath);

        if (sDailogName === "Code") {


          var checkComponent = await this.checkDuppicateComponent(sSelected.ProductCode);
          if (checkComponent.length > 0) {
            MessageBox.error("Material Code. ใบนี้มีการสร้างไว้แล้ว โปรดกลับไปเพิ่ม Batch ที่ Material Code.: " + sSelected.ProductCode);


          } else {
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Material", sSelected.ProductCode);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MRPController", sSelected.MRPController);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ProdnSup", sSelected.ProdnSup);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MatGrp", sSelected.MatGrp);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "CWM", sSelected.CWM);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Unit", sSelected.Unit);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SelectUnit", sSelected.Unit);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BaseUnit", sSelected.Unit);
            if (sGetObj.ScreenType === "03") {
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BaseUnit", sSelected.Unit);

              var setSize = await this.findSize(sSelected.ProductCode);

              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Size", setSize);
            }
          }





        } else if (sDailogName === "Stroage") {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Location", sSelected.StorageLocation);
          if (this._PassDB.BatchFlag === false) {
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "OnHand", sSelected.URStock);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "RemainStock", sSelected.RemainStock);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "RemainStockParrallel", sSelected.RemainStockParrallel);
          }
        } else if (sDailogName == "Batch") {
          // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Material", sSelected.ProductCode);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Batch", sSelected.Batch);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Location", sSelected.StorageLocation);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SupplierBatch", sSelected.SupplierBatch);
          // sObj.SupplierBatch = filterBatchHelps.SupplierBatch;
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === sSelected.ProductCode
          );
          if (filteredProducts) {
            var getConvertUnit = UnitList.find((obj) => obj.UoM !== sSelected.Unit);
            var getConvertUniqUnit = UnitList.find((obj) => obj.UoM !== this._PassDB.BaseUnit && obj.UoM !== "KG");
            var setUnitConvert;

            if (getConvertUniqUnit) {
              setUnitConvert = getConvertUniqUnit.UoM;
            } else {
              setUnitConvert = getConvertUnit.UoM;
            }
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BatchFlag", filteredProducts.BatchFlag);
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MRPController", filteredProducts.MRPController);
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ProdnSup", filteredProducts.ProdnSup);
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "MatGrp", filteredProducts.MatGrp);
            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "CWM", filteredProducts.CWM);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Unit", filteredProducts.Unit);

            // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "BaseUnit", filteredProducts.Unit);
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "SelectUnit", filteredProducts.Unit);
            if (filteredProducts.CWM === true && sSelected.UoMParallel === "KG") {
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ParallelUoM", sSelected.UoMParallel);
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ConvertUnit", setUnitConvert);
            } else {
              callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ParallelUoM", "");
              if (filteredProducts.Unit === sSelected.UoMParallel) {
                // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ConvertUnit", "");
              } else {
                callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "ConvertUnit", setUnitConvert);

              }
            }
          }
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "OnHand", sSelected.URStock);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "RemainStock", sSelected.RemainStock);
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "RemainStockParrallel", sSelected.RemainStockParrallel);
          if (sGetObj.ScreenType === "03") {

            if (sGetObj.Unit === "L30") {
              // callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "NetQty", sSelected.URStockParallel);

            }
          }

          // findLastBatch: async function (sProductCode,sPlant,sSloc) {
        }
        if (sGetObj.ScreenType === "01") {
          var getDen = await this.findDensity(getModel);

          if (getDen) {
            callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Density", getDen);
          }
        }
        var getDen30 = await this.Density30(getModel.Material, getModel.Plant, getModel.Batch);

        if (getDen30) {
          callFunction.upDateModel(this.oBatchDialog, sSetType, sSetPath, "Density30", getDen30);
        }

        this._PassValueToCalConvert(getModel, sSetPath, sSetType);
        oModel.refresh(true);
      },

      _onFilterConfirm: async function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        var setUnit, getDen, getObject, setPath, setType;
        // var batchDialogModel = this.oBatchDialog.getModel();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oSelectedItem) {
          var getSelected = oSelectedItem[0].getObject();
          if (this.HelpAddNew) {
            setPath = this.HelpAddNew.sPath;

            setType = "EditPath";

            getObject = callFunction.getDataModel(this.oBatchDialog, setType, setPath);

          } else {
            setPath = 0;
            setType = "Edit";
            getObject = callFunction.getDataModel(this.oBatchDialog, setType, setPath);

          }

          oEvent.getSource().getBinding("items").filter([]);
          this._getUpdateStruture(oDailogName, setType, setPath, getObject, getSelected);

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

        var aFilters = [];
        aFilters.push(
          new Filter("ProductCode", FilterOperator.Contains, getMat)
        );
        oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
      },
      onSuggestBatch: function (oEvent) {
        var getModelObj, getPath, getSloc, getMat, getInOut, getCheckBatch;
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
          getCheckBatch = oEvent.getSource().getParent().getFields()[1].getSelected();
        } else {
          getModelObj = this.oBatchDialog.getModel();
          getSloc = getModelObj.getProperty("/Location");
          getMat = getModelObj.getProperty("/Material");
          getInOut = getModelObj.getProperty("/InOut");
          getCheckBatch = this._FormElement(this.oBatchDialog.getContent()[0], 0, 2, 1).getSelected();
        }
        if (getCheckBatch === true) {
          getMat = this._parts[0] + "-" + this._parts[1];
        }
        var sTerm = oEvent.getParameter("suggestValue");

        var aFilters = [new Filter("ProductCode", FilterOperator.EQ, getMat)];

        if (getSloc) {
          aFilters.push(
            new Filter("StorageLocation", FilterOperator.EQ, getSloc)
          );
        }

        if (sTerm) {
          aFilters.push(new Filter("Batch", FilterOperator.Contains, sTerm));
        }

        oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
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
        var oModel = this.getView().getModel("GIBatch");
        var productCodeList = oModel.getProperty("/StorageList");
        var filteredLocations = productCodeList.find(
          (product) => product.StorageLocation === getInputValue
        );
        if (filteredLocations) {
          oInput.setValueState("None");
          this._getUpdateStruture("Stroage", sType, sIndex, getObject, filteredLocations);
        } else {
          // oInput.setValueState("Error");
          // oInput.setValueStateText("ไม่มี Stroage Location นี้");
          callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Location", getInputValue);
          // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Location", "");
        }
        // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Location", getInputValue);

      },
      onChangeMaterial: async function (oEvent, sType, sIndex) {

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
        var oModel = this.getView().getModel("GIBatch");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var filteredProducts = productCodeList.find(
          (product) => product.ProductCode === getInputValue
        );
        if (filteredProducts) {
          var checkComponent = await this.checkDuppicateComponent(filteredProducts.ProductCode);
          if (checkComponent.length > 0) {
            MessageBox.error("Material Code. ใบนี้มีการสร้างไว้แล้ว โปรดกลับไปเพิ่ม Batch ที่ Material Code.: " + filteredProducts.ProductCode);
            filteredProducts = productCodeList.find(
              (product) => product.ProductCode === this._PCId
            );
            this._getUpdateStruture("Code", sType, sIndex, getObject, filteredProducts);
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Material",  this._PCId);
          } else {
            if (filteredProducts) {
              oInput.setValueState("None");
              this._getUpdateStruture("Code", sType, sIndex, getObject, filteredProducts);
            } else {
              // oInput.setValueState("Error");
              // oInput.setValueStateText("ไม่มี Product Code นี้");
              callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Material", getInputValue);
            }

          }
        }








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
        var oModel = this.getView().getModel("GIBatch");
        var BatchList = oModel.getProperty("/BatchHelpList");
        var filteredBatchLists = BatchList.find(
          (product) => product.Batch === getInputValue
        );
        if (filteredBatchLists) {
          oInput.setValueState("None");
          this._getUpdateStruture("Batch", sType, sIndex, getObject, filteredBatchLists);
          this._PassValueToCalConvert(getObject, sIndex, sType);
        } else {
          // 
          // if(getInputValue){
          //   oInput.setValueState("Error");
          //   oInput.setValueStateText("ไม่มี Batch นี้");

          // }
          callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Batch", getInputValue);


          // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Batch", "");
          // if (getInputValue) {
          //   callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Batch", getInputValue.toUpperCase());

          // }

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
        this._reFetchOrder("Refresh");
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
      _handleEdit: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableGIBatch = this.getView().byId("tableGIBatch");
        tableGIBatch.setMode("MultiSelect");

      },
      _handleCancel: function (oEvent) {
        // var GIBatchPage = this.getView().byId("GIBatch"),
        //   footerState = GIBatchPage.getShowFooter() ? false : true;
        // GIBatchPage.setShowFooter(footerState);

        // this._setBidingForm(this._PassDB.MRPController);
      },
      _handleDelete: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableGIBatch = this.getView().byId("tableGIBatch");
        tableGIBatch.setMode("Delete");

      },
      onDelete: async function (oEvent) {
        var oModel = this.getView().getModel("GIBatch");
        var getNotis = oModel.getProperty("/messageNoti");
        var getDelete = oEvent.getParameters("listItem").listItem;
        var getObject = getDelete.getBindingContext("GIBatch").getObject();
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
                copieObject.MeterAfter = copieObject.MeterAfter.toString();
                copieObject.MeterBefore = copieObject.MeterBefore.toString();
                copieObject.NetQty = copieObject.NetQty.toString();
                copieObject.PartFull = copieObject.PartFull.toString();
                copieObject.Temperature = copieObject.Temperature.toString();
                copieObject.GainLoss = copieObject.GainLoss.toString();
                copieObject.Size = copieObject.Size.toString();
                copieObject.Actual = copieObject.Actual.toString();
                copieObject.Qty = copieObject.Qty.toString();
                if (typeof copieObject.ConvertQty === 'undefined') {
                  copieObject.ConvertQty = "0.000";
                }
                // if()
                copieObject.ConvertQty = copieObject.ConvertQty.toString();
                copieObject.OnHand = copieObject.OnHand.toString();
                copieObject.UseQty = copieObject.UseQty.toString();
                copieObject.SupplierBatch = copieObject.SupplierBatch.toString();
                // copieObject.PlanQty = copieObject.PlanQty.toString();
                copieObject.ParallelQty = copieObject.ParallelQty.toString();
                copieObject.VolumeObs = copieObject.VolumeObs.toString();
                copieObject.ReqQty = copieObject.ReqQty.toString();
                copieObject.WithdrawQty = copieObject.WithdrawQty.toString();
                copieObject.SamplingQty = copieObject.SamplingQty.toString();
                copieObject.LossQty = copieObject.LossQty.toString();
                copieObject.DeleteFlag = true;
                if (copieObject.temp === true) {
                  var tempKey = copieObject.Order + copieObject.OrderItem + copieObject.Material + copieObject.ItemNo;
                  var foudObject = tempModel.findIndex(obj => (obj.Order + obj.OrderItem + obj.Material + obj.ItemNo) === tempKey)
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



        var getList = this.getView().byId("tableGIBatch");
        await this.onSelectionChange(getList);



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


          var copieObject = {
            ...oSelectedObject,
          };

          copieObject.PostingDate = customFormat.DateFormat(PostDate);
          copieObject.Density = copieObject.Density.toString();
          copieObject.Density30 = copieObject.Density30.toString();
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
          copieObject.UseQty = copieObject.UseQty.toString();
          copieObject.SupplierBatch = copieObject.SupplierBatch.toString();

          copieObject.ParallelQty = copieObject.ParallelQty.toString();
          copieObject.VolumeObs = copieObject.VolumeObs.toString();
          copieObject.ReqQty = copieObject.ReqQty.toString();
          copieObject.WithdrawQty = copieObject.WithdrawQty.toString();
          copieObject.SamplingQty = copieObject.SamplingQty.toString();
          copieObject.LossQty = copieObject.LossQty.toString();
          copieObject.RemainStock = copieObject.RemainStock.toString();
          copieObject.RemainStockParrallel = copieObject.RemainStockParrallel.toString();
          if (oType == "Cancel") {
            if (oSelectedObject.GI == true) {
              copieObject["GI_CANCEL"] = true;
              upDateList.push(copieObject);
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
              if (oType == "Post") {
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
                } else if (copieObject.CWM === true) {
                  if (copieObject.ParallelUoM && parseFloat(copieObject.ParallelQty) === 0) {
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

                  } else if (parseFloat(copieObject.Qty) === 0) {
                    if (copieObject.ScreenType === "01" || copieObject.ScreenType === "02" || copieObject.ScreenType === "03") {
                      if (parseFloat(copieObject.ParallelQty) === 0 && copieObject.CWM) {
                        upDateList.push(copieObject);
                        // upDateList.push(
                        //   that.doMessageboxAction("Qty", copieObject, oSelectedObject)
                        // );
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
                      // upDateList.push(
                      //   that.doMessageboxAction("Qty", copieObject, oSelectedObject)
                      // );
                    }
                  } else {

                    upDateList.push(copieObject);
                  }
                } else {

                  if (parseFloat(copieObject.Qty) === 0) {
                    if (copieObject.ScreenType === "01" || copieObject.ScreenType === "02" || copieObject.ScreenType === "03") {
                      upDateList.push(copieObject);
                      // upDateList.push(
                      //   that.doMessageboxAction("Qty", copieObject, oSelectedObject)
                      // );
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
                    upDateList.push(copieObject);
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

                var foudObject = tempModel.findIndex(obj => (obj.Order + obj.OrderItem + obj.Material + obj.ItemNo) === msg.key)
                if (foudObject !== -1) {
                  tempModel.splice(foudObject, 1);
                  that._UpdateTemp(tempModel);
                }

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
            console.log(err)
            console.error(err);
          });
      },
      doMessageboxAction: function (sType, item, oSelectedObject) {
        var oModel = this.getView().getModel("GIBatch");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        return new Promise(function (resolve, reject) {
          sap.m.MessageBox.warning(
            "รายการ " +
            item.ItemNo +
            " ไม่ได้ระบุปริมาณ " + sType + " ยืนยันการส่งหรือไม่?",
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

      onScanSuccess: function (oEvent) {

        var setPath, setType, getObject;
        if (oEvent.getParameter("cancelled")) {
          MessageToast.show("Scan cancelled", { duration: 1000 });
        } else if (oEvent.getParameter("text")) {
          var oModel = this.getView().getModel("GIBatch");
          var BatchHelpList = oModel.getProperty("/BatchHelpList");
          var StorageList = oModel.getProperty("/StorageList");


          var parts = oEvent.getParameter("text").split("|");
          var getLocation = parts[0];
          var getBatch = parts[1];
          var filteredStorageList = StorageList.find(
            (product) => product.StorageLocation === getLocation
          );
          var filteredBatchLists = BatchHelpList.find(
            (product) => product.Batch === getBatch
          );

          if (typeof this.oBatchDialog.getModel("dialog") !== "undefined") {
            setPath = oEvent.getSource().getParent().getParent().getParent().getBindingContext("dialog").sPath;
            setType = "EditPath";
            getObject = callFunction.getDataModel(this.oBatchDialog, setType, setPath);

          } else {
            setPath = 0;
            setType = "Edit";
            getObject = callFunction.getDataModel(this.oBatchDialog, setType, setPath);

          }

          if (filteredStorageList) {
            callFunction.upDateModel(this.oBatchDialog, setType, setPath, "Location", getLocation);
          } else {
            MessageToast.show("Not Found Stroage Location");
          }
          if (filteredBatchLists) {
            this._getUpdateStruture("Batch", setType, setPath, getObject, filteredBatchLists);
            // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Location", filteredBatchLists);

          } else {
            MessageToast.show("Not Found Batch");
          }
          // this._getUpdateStruture(oDailogName, setType, setPath, getObject, getSelected);
        }

        // "Stroage,Btach"

        // this._getUpdateStruture(oDailogName, setType, setPath, getObject, getSelected);

      },
      onScanError: function (oEvent) {
        MessageToast.show("Scan failed: " + oEvent, { duration: 1000 });
      },
    });
  }
);
