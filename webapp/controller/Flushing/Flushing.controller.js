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
    "zppe0021/baseController/formatValue",
    "zppe0021/baseController/baseController",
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
    GridData,
    customFormat,
    callFunction
  ) {
    "use strict";

    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
    return BaseController.extend("zppe0021.controller.Flushing.Flushing", {
      formatter: customFormat,
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          ProductCodeGI: [],
          ProductCodeGR: [],
          StorageList: [],
          StorageListGR: [],
          BatchHelpList: [],
          BatchHelpMCH1: [],
          messageNoti: [],
          unitList: [],
          ReasonMovement: [],
          StorageListTrue: [],
          StorageListFalse: [],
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

        this._BatchMCH1Dialog = Fragment.load({
          id: this.createId("filterBatchMCH1"),
          name: "zppe0021.view.fragment.filterBatchMCH1",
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
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._PassDB = oLocalStorage.get("ListPOModel");

        if (this._Combine !== " ") {
          this._currentPO = oEvent.getParameter("arguments").Combine;
        } else {
          this._currentPO = oEvent.getParameter("arguments").PO;

        }
        this._TempModel = oLocalStorage.get("TempModel").Flushing;
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

        // this._onClearMsg();
        // this._refreshView();

        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ]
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

                  that._PassDB = curentOrderObject;
                }
                if (OriginObject) {

                  that._POModel = OriginObject;
                }

              }
              that._onClearMsg();
              that._refreshView();

            }.bind(this)
          )
          .catch(function (oError) {

            that._onClearMsg();
            that._refreshView();
            console.error(oError);
          });



      },
      _refreshView: function () {
        this.getTable = this.getView().byId("tableFlushing");

        // FluhsingCodeSet
        // var DefaultBtn = this.getView().byId("DefaultBatch");
        this.getTable.setBusy(true);
        this.BtnAdd = this.getView().byId("AddBatchBtn");
        this.BtnAdd.setBusy(true);

        this.oModel = this.getView().getModel("Flushing");

        this.oModel.setProperty("/ComponentList", []);
        this.oModel.setProperty("/ComponentTemp", this._TempModel);

        // oFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZI"));

        var oFilter = [
          new Filter("Order", "EQ", this._currentPO),
          new Filter("TransType", "EQ", "03"),
        ];


        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);



        var getReason = this.fetchOdata("GetReasonMvtSet", [
          new Filter("TransType", "EQ", "03"),
          new Filter("FlushCost", "EQ", false),
        ]);



        this.filterPlant = [new Filter("Plant", "EQ", this._Plant)];



        var that = this;


        getReason
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              // 
              that.oModel.setProperty("/ReasonMovement", oDataCopie);

            }.bind(this)
          )
          .catch(function (oError) {

          });



        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              var Order = that._currentPO,
                ComponentTemp = that.oModel
                  .getProperty("/ComponentTemp")
                  .filter(function (component) {
                    return component.Order === Order;
                  });



              that.oModel.setProperty("/PO", that._PassDB);
              var addTempToDataCopie = oDataCopie.concat([...ComponentTemp]);

              that.oModel.setProperty("/ComponentList", addTempToDataCopie);
              that.refreshTable(that.oModel);
              that.BtnAdd.setBusy(false);

              that.getTable.setBusy(false);

            }.bind(this)
          )
          .catch(function (oError) {

          });



      },
      helpFetchMat: async function (sObj) {
        console.log(sObj)

        this.TableFilterProduct = Fragment.byId(
          this.createId("ProductCode"),
          "ProductCodeDialog"
        );

        let filteredIn, filteredOut, getProductList, ProductCodeGR, ProductCodeGI;
        this.TableFilterProduct.setBusy(true);
        var that = this;
        let getMatPerson = await this.fetchFluhsingCodeSet();
        if (getMatPerson.length > 0) {
          if (sObj.InOut === true) {
            filteredIn = getMatPerson.filter(item => item.InOut === "1");
            console.log(filteredIn)
            if (!filteredIn || filteredIn.length === 0) {
              ProductCodeGI = await this.fetchProductListSet();
              ProductCodeGR = [];
              getProductList = ProductCodeGI;
            } else {
              ProductCodeGI = [];
              ProductCodeGR = filteredIn;
              getProductList = ProductCodeGR;

            }

          } else if (sObj.InOut === false) {
            if (that._PassDB.OrderType === "FL01") {
              let FetchProductCode = await this.fetchProductListSet();
              FetchProductCode.sort((a, b) => {
                return b.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom ? 1 : -1;
              });

              let gatDefault = FetchProductCode.find(component =>
                component.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom
              );
              console.log(gatDefault)
              if (gatDefault) {
                gatDefault["InOut"] = "2";
                getMatPerson.unshift(gatDefault);
              }

            }

            filteredOut = getMatPerson.filter(item => item.InOut === "2");

            if (!filteredOut || filteredOut.length === 0) {
              ProductCodeGI = await this.fetchProductListSet();
              ProductCodeGR = [];
              getProductList = ProductCodeGI;
            } else {
              ProductCodeGI = [];
              ProductCodeGR = filteredOut;
              getProductList = ProductCodeGR;
            }


          }

        } else {
          if (sObj.InOut === false) {
            if (that._PassDB.OrderType === "FL01") {
              let FetchProductCode = await this.fetchProductListSet();
              FetchProductCode.sort((a, b) => {
                return b.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom ? 1 : -1;
              });

              let gatDefault = FetchProductCode.find(component =>
                component.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom
              );
              console.log(gatDefault)
              if (gatDefault) {
                gatDefault["InOut"] = "2";
                getMatPerson.push(gatDefault);
              }
              ProductCodeGI = [];
              ProductCodeGR = getMatPerson;
              getProductList = ProductCodeGR;

            } else {
              ProductCodeGI = await this.fetchProductListSet();
              ProductCodeGR = [];
              getProductList = ProductCodeGI;
            }
          } else {
            ProductCodeGI = await this.fetchProductListSet();
            ProductCodeGR = [];
            getProductList = ProductCodeGI;
          }

        }

        that.oModel.setProperty("/ProductCodeGR", ProductCodeGR);
        that.oModel.setProperty("/ProductCodeGI", ProductCodeGI);
        that.oModel.setProperty("/ProductCodeList", getProductList);

        that.TableFilterProduct.setModel(that.oModel);
        that.TableFilterProduct.setBusy(false);

        // console.log(that._PassDB.OrderType)
        // if(sObj.InOut === true){

        // }else if(sObj.InOut === false){

        // }
        // try {
        //     let getMatPerson = await this.fetchOdata("FluhsingCodeSet",
        //       [new Filter("Plant", "EQ", this._Plant),
        //       new Filter("Order", "EQ", this._currentPO),
        //       new Filter("Person", "EQ", this._POModel.Responsible),
        //       new Filter("TransType", "EQ", "03"),
        //     ]);
        //     let ProductMatPerson = getMatPerson.results;
        //     console.log(ProductMatPerson)
        //     if (ProductMatPerson.length > 0) {
        //       ProductMatPerson.sort((a, b) => a.Seq - b.Seq);

        //       that.oModel.setProperty("/ProductCodeGR", ProductMatPerson);
        //       that.oModel.setProperty("/ProductCodeList", ProductMatPerson);
        //       that.TableFilterProduct.setModel(that.oModel);
        //       that.TableFilterProduct.setBusy(false);
        //     } else {
        //       let getProductList = await this.fetchOdata("ProductListSet", this.filterPlant);
        //       let ProductCodeList = getProductList.results;

        //       if (that._PassDB.OrderType === "FL01") {
        //         ProductCodeList.sort((a, b) => {
        //           return b.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom ? 1 : -1;
        //         });

        //         let gatDefault = ProductCodeList.find(component => 
        //           component.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom
        //         );
        //         console.log(gatDefault)
        //         if (gatDefault) {
        //           gatDefault["InOut"] = "2";
        //           ProductMatPerson.unshift(gatDefault);
        //         }
        //       }

        //       that.oModel.setProperty("/ProductCodeGI", ProductCodeList);
        //       that.oModel.setProperty("/ProductCodeList", ProductCodeList);
        //       that.TableFilterProduct.setModel(that.oModel);
        //       that.TableFilterProduct.setBusy(false);
        //     } 

        // } catch (error) {
        //   that.TableFilterProduct.setBusy(false);
        //   console.error(error);
        // }



        // var oDataPromises = [
        //   getMatPerson,
        //   getProductList,
        //   // getBatchMCH1,
        // ]



        // await Promise.all(oDataPromises)
        //   .then(function (results) {
        //     console.log(results)

        //     var ProductMatPerson = results[0].results;
        //     var ProductCodeList = results[1].results;

        //     if (ProductMatPerson.length > 0) {
        //       ProductMatPerson = ProductMatPerson.sort(function (a, b) {
        //         return a.Seq - b.Seq;
        //       });
        //     }

        //     if (that._PassDB.OrderType === "FL01") {
        //       ProductCodeList.sort((a, b) => {
        //         if (b.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom) {

        //           return 1; // Move b to first
        //         } else {
        //           return -1;
        //         }

        //       });

        //       var gatDefault = ProductCodeList.find((component) => {
        //         return component.ProductCode === oLocalStorage.get("ListPOModel").matCodeBom;
        //       });


        //       if (gatDefault) {
        //         gatDefault["InOut"] = "2";
        //         ProductMatPerson.unshift(gatDefault)
        //       }


        //     }
        //     that.oModel.setProperty("/ProductCodeGR", ProductMatPerson);
        //     that.oModel.setProperty("/ProductCodeGI", ProductCodeList);
        //     var setMode;
        //     if(ProductMatPerson.length > 0){
        //       setMode = that.oModel.getProperty("/ProductCodeGR");
        //     }else{
        //       setMode = that.oModel.getProperty("/ProductCodeGI");
        //     }
        //     that.oModel.setProperty("/ProductCodeList", setMode);


        //     that.TableFilterProduct.setModel(that.oModel);
        //     that.TableFilterProduct.setBusy(false);
        //     // var MCH1 = results[2].results;
        //     // that.oModel.setProperty("/BatchHelpMCH1", MCH1);
        //     // var TableFilterBatchMCH1 = Fragment.byId(
        //     //   that.createId("filterBatchMCH1"),
        //     //   "BatchpMCHDialog"
        //     // );
        //     // TableFilterBatchMCH1.setModel(that.oModel);

        //   })
        //   .catch(function (error) {
        //     that.TableFilterProduct.setBusy(false);
        //     console.error(error)

        //   });


      },
      fetchFluhsingCodeSet: async function () {
        try {
          let getMatPerson = await this.fetchOdata("FluhsingCodeSet",
            [new Filter("Plant", "EQ", this._Plant),
            new Filter("Order", "EQ", this._currentPO),
            new Filter("Person", "EQ", this._POModel.Responsible),
            new Filter("TransType", "EQ", "03"),
            ]);
          let ProductMatPerson = getMatPerson.results;
          return ProductMatPerson;
        } catch (error) {
          console.error(error);
          return [];
        }

      },
      fetchProductListSet: async function () {
        try {
          let getProductList = await this.fetchOdata("ProductListSet", this.filterPlant);
          let ProductCodeList = getProductList.results;
          return ProductCodeList;
        } catch (error) {
          console.error(error);
          return [];
        }

      },
      helpFetchSloc: async function (sObj) {
        this.locationIN = Fragment.byId(this.createId("filterStroageGR"), "StorageLocationDialogGR");
        this.locationOut = Fragment.byId(this.createId("filterStroage"), "StorageLocationDialog");
        this.locationIN.setBusy(true);
        this.locationOut.setBusy(true);

        var filterMapPerson = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("Person", "EQ", this._POModel.Responsible),
          new Filter("TransType", "EQ", "03"),
        ];
        var that = this;
        try {
          if (sObj.InOut === true) {
            let setMapPersonHelp = await this.fetchOdata("MapPersonLocationSet", filterMapPerson);
            let mapSlocList = setMapPersonHelp.results;
            if (mapSlocList.length > 0) {
              that.oModel.setProperty("/StorageListGR", mapSlocList);
            } else {
              let getStorageListGR = await this.fetchOdata("SlocHelpSet", this.filterPlant);
              let slocGRList = getStorageListGR.results;
              if (slocGRList.length > 0) {
                that.oModel.setProperty("/StorageListGR", slocGRList);
              }
            }
            that.locationIN.setModel(that.oModel);
            that.locationIN.setBusy(false);
            that.locationOut.setBusy(false);
          } else if (sObj.InOut === false) {

            if (sObj.BatchFlag === true) {
              let getStorageList = await this.fetchOdata("BatchHelpSet", [new Filter("Plant", "EQ", this._Plant)
                , new Filter("ProductCode", "EQ", sObj.Material)
              ]);
              let slocList = getStorageList.results;
              that.oModel.setProperty("/StorageListTrue", slocList);
              that.oModel.setProperty("/StorageList", slocList);
              that.locationOut.setModel(that.oModel);
              that.locationIN.setBusy(false);
              that.locationOut.setBusy(false);
            } else if (sObj.BatchFlag === false) {
              let getStockList = await this.fetchOdata("StockHelpSet", [new Filter("Plant", "EQ", this._Plant)
                , new Filter("ProductCode", "EQ", sObj.Material)
              ]);
              let slocOutList = getStockList.results;
              that.oModel.setProperty("/StorageListFalse", slocOutList);
              that.oModel.setProperty("/StorageList", slocOutList);
              that.locationOut.setModel(that.oModel);
              that.locationIN.setBusy(false);
              that.locationOut.setBusy(false);
            }



          }

          // that.TableFilterBatch.setModel(that.oModel);


        } catch (error) {
          console.log(error)
          that.locationIN.setBusy(false);
          that.locationOut.setBusy(false);
        }


        // var setMapPersonHelp = this.fetchOdata("MapPersonLocationSet", filterMapPerson);
        // var getStorageListGR = this.fetchOdata("SlocHelpSet",  this.filterPlant);
        // var getStorageList = this.fetchOdata("BatchHelpSet",  this.filterPlant);


        // var PromisesLocation = [
        //   setMapPersonHelp,
        //   getStorageListGR,
        //   getStorageList,
        //   getStockList
        // ]

        // var that = this;
        // Promise.all(PromisesLocation)
        //   .then(function (results) {

        //     var sLocDB;
        //     var mapSLoc = [...results[0].results];

        //     if (mapSLoc.length > 0) {

        //       sLocDB = mapSLoc;
        //     } else {
        //       sLocDB = results[1].results;
        //     }
        //     that.oModel.setProperty("/StorageListGR", sLocDB);

        //     var TableFilterBatch = Fragment.byId(
        //       that.createId("filterStroageGR"),
        //       "StorageLocationDialogGR"
        //     );

        //     TableFilterBatch.setModel(that.oModel);

        //     that.oModel.setProperty("/StorageListTrue", results[2].results);
        //     that.oModel.setProperty("/StorageListFalse", results[3].results);

        //   })
        //   .catch(function (error) {
        //     console.error(error)

        //   });


        // var oModel = this.getView().getModel("Flushing");
        // var StorageListTrue = oModel.getProperty("/StorageListTrue");
        // var StorageListFalse = oModel.getProperty("/StorageListFalse");




        // if (sMaterial.BatchFlag === true) {
        //   // getStorageList
        //   oModel.setProperty("/StorageList", StorageListTrue);
        //   var TableFilterStroage = Fragment.byId(
        //     this.createId("filterStroage"),
        //     "StorageLocationDialog"
        //   );
        //   TableFilterStroage.setModel(oModel);

        // } else {
        //   oModel.setProperty("/StorageList", StorageListFalse);
        //   var TableFilterStroage = Fragment.byId(
        //     this.createId("filterStroage"),
        //     "StorageLocationDialog"
        //   );
        //   TableFilterStroage.setModel(oModel);

        // }

      },

      helpFetchBatch: async function (sObj) {
        this.outBatch = Fragment.byId(this.createId("filterBatch"), "BatchNoDialog");
        this.inBatch = Fragment.byId(this.createId("filterBatchMCH1"), "BatchpMCHDialog");
        this.outBatch.setBusy(true);
        this.inBatch.setBusy(true);
        var that = this;
        // oFilter.push(new Filter("ProductCode", FilterOperator.Contains, getObject.Material));
        try {
          if (sObj.InOut === true) {
            let getBatchMCH1 = await this.fetchOdata("BatchHelp1Set", []);
            let batchINList = getBatchMCH1.results;
            that.oModel.setProperty("/BatchHelpMCH1", batchINList);
            that.inBatch.setModel(that.oModel);

            that.outBatch.setBusy(false);
            that.inBatch.setBusy(false);
          } else if (sObj.InOut === false) {
            let getBatchHelpList = await this.fetchOdata("BatchHelpSet", [new Filter("Plant", "EQ", this._Plant)
              , new Filter("ProductCode", "EQ", sObj.Material)]);
            let batchOUTList = getBatchHelpList.results;
            that.oModel.setProperty("/BatchHelpList", batchOUTList);
            that.outBatch.setModel(that.oModel);

            that.outBatch.setBusy(false);
            that.inBatch.setBusy(false);
          }
        } catch (error) {
          console.log(error)
          that.outBatch.setBusy(false);
          that.inBatch.setBusy(false);
        }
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
        oVal["ItemSet"].forEach(function (sObj, index) {
          if (typeof sObj.CWM !== "boolean") {
            delete sObj.CWM;
          }
          // delete sObj.default
          delete sObj.EditState;
          delete sObj.temp;
          // delete sObj.BatchFlag;
          // delete copieObject.temp;
          // delete copieObject.CWM;
          // delete copieObject.BatchFlag;
          // delete copieObject.EditState;
        })


        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {
              oData.ItemSet.results.forEach((item) => {
                var message = {
                  title: "Material: " + item.Material,
                  subtitle: "รายการ: " + item.ItemNo,
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description: "Material: " + item.Material + " รายการ :" + item.ItemNo + " " + msg + "สำเร็จ",
                  key: item.Order + item.Material + item.ItemNo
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
      getBatchStatus: async function (sMat, sScreenType, sItemNo, sType) {

        const oFilter = [
          new Filter("Order", "EQ", this._currentPO),
          new Filter("TransType", "EQ", "03"),
          // new Filter("Order", "EQ", this._POId),
          // new Filter("TransType", "EQ", "02"),
          // new Filter("OrderItem", "EQ", this._PassDB.OrderItem),

        ];
        if (sType === true) {

        } else {
          // new Filter("Material", "EQ", sMat),
          oFilter.push(new Filter("Material", "EQ", sMat));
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
          Damage: tempModel.Damage,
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
        tableFlushing.setMode("MultiSelect");

        var EditBtn = this.getView().byId("EditBtn"),
          DeleteBtn = this.getView().byId("DeleteBtn")
        EditBtn.setVisible(false);
        DeleteBtn.setVisible(true);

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
          // return new sap.m.CustomListItem({

          // })


          return new GroupHeaderListItem({
            title: "Add RefItem: " + customFormat.FormatZeroMatCode(oGroup.key),
            type: "Navigation",
            press: function (oEvent) {
              // this._handleOpenType(oEvent, oGroup.key);
              this._handleAdd(oEvent, oGroup.key, false);
            }.bind(this),
            upperCase: false,
          });
        }
      },
      _handleOpenType: function (oEvent, sKey, sType) {
        if (!this._oPopover) {
          this._oPopover = new sap.m.Popover({
            showHeader: false,
            // title: "My Popover",
            placement: "PreferredRightOrFlip",
            content: [
              new sap.m.DisplayListItem({
                label: "Default Batch", type: "Navigation", press: function (oEvent) {
                  this._handleAdd(oEvent, sKey, true);
                }.bind(this)
              }),
              new sap.m.DisplayListItem({
                label: "Add", type: "Navigation", press: function (oEvent) {
                  this._handleAdd(oEvent, sKey, false);
                }.bind(this)
              })
            ],
            // endButton: [new sap.m.Button({ text: "Close", press: this.onClosePopover.bind(this) })]
          });
        }

        // Open the popover
        this._oPopover.openBy(oEvent.getSource());

      },
      onClosePopover: function () {
        // Close the popover
        if (this._oPopover) {
          this._oPopover.close();
        }
      },
      formateReasonDes: function (sReason) {
        var oModel = this.getView().getModel("Flushing");
        var getReason = oModel.getProperty("/ReasonMovement");
        var filterReason = getReason.find(reason => reason.ReasonMvt === sReason);
        if (filterReason) {
          return filterReason.ReasonMvtDesc
        } else {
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
        if (sTemp === true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI == true) {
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
      fommatterScreenType: function (sInOut, ScreenType) {
        // 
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
        if (sTemp === true) {
          return "New";
        } else {
          if (sEdit || sEdit === true) {
            return "Edited";
          } else {
            if (sGI == true) {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return "Approve";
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

      _handleAdd: function (oEvent, sType, sDefault) {
        var setRefItem, setInOut;
        if (sType !== "AddNew") {
          setRefItem = sType;
        } else {
          setRefItem = "Add New";
        }
        if (sDefault === true) {
          setInOut = true;
        } else {
          setInOut = false;
        }
        var oDialogModel = new JSONModel({
          listItem: [],
          InOut: setInOut,
          refItem: customFormat.FormatZeroMatCode(setRefItem),
          default: sDefault
        });

        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel, "dialog");
            oDialog.open();
          }.bind(this)
        );
      },
      _blankBatch: function () {
        var newBatch = {
          Batch: "",
          SupplierBatch: "",
          BatchFlag: false,
          DeleteFlag: false,
          DocDate: this._PassDB.ScheduledDate,
          ItemNo: "",
          ItemText: "",
          Location: "",
          Material: "",
          InOut: false,
          MRPController: "",
          Order: this._currentPO,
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
          Density30: "0.000",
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
          ReasonMvt: "",
          SelectUnit: "",
          DeafaultType: false,
          OnHand: "0.000",
          RemainStock: "0.000",
          RemainStockParrallel: "0.000",
          temp: true,
          GI: false,
        };

        return newBatch;
      },
      _AddMoreInOut: function (oEvent) {
        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            var getDialogModel = oDialog.getModel("dialog");
            var newBatch = this._blankBatch();

            // newBatch.DeafaultType = getDialogModel.getProperty("/default");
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
        sObj.InOut = batchInOut.getState();


        sObj.ScreenType = batchScreen.getSelectedKey();
        this.helpFetchMat(sObj);

        if (sObj.InOut === true) {
          this.helpFetchBatch(sObj);
          if (this._PassDB.OrderType === "BL01" && this._PassDB.MRPController === "I03") {
            sObj.Batch = this._PassDB.BatchNo;
          }
          sObj.ReasonMvt = "3003";
        }
        if (sObj.DeafaultType === true) {
          sObj.Batch = this._PassDB.BatchNo;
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

        batchForm.addFormContainer(getFormat);
        var iIndex = sIndex;
        batchList.getItems()[iIndex].addContent(batchForm);
      },
      _onSwitchChange: function (oEvent) {
        var getState = oEvent.getParameters("state");
        var getDialogModel = this.oBatchDialog.getModel("dialog");
        getDialogModel.setProperty("/InOut", getState.state);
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
          var oContext = oSelectedItem.getBindingContext("Flushing");
          getObject = oContext.getObject();
          console.log(getObject)
          if (getObject.temp === true) {
            getObject = getObject;
          } else {
            BatchStatus = await that.getBatchStatus(getObject.Material,getObject.ScreenType, getObject.ItemNo, false);
            if (BatchStatus.results.length > 0) {
              getObject = BatchStatus.results[0];
              console.log( BatchStatus.results[0])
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
        var oCell = oEvent.getSource().getBindingContext("Flushing");
        var oModel = this.getView().getModel("Flushing");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );

        let getObject = oCell.getObject();
        if (getObject.temp === true) {
          getObject = getObject;

        } else {
          const BatchStatus = await this.getBatchStatus(getObject.Material,getObject.ScreenType, getObject.ItemNo, false);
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
           this._handleRefresh(oModel);
        } else {

          var getUnitList = await this.fetchOdata("MatAddUoMSet", [new Filter("Material", "EQ", oCell.getProperty("Material")),]);
          const uniqueArray = this.removeDuplicateObjects(getUnitList.results);
          var unitModel = new sap.ui.model.json.JSONModel(uniqueArray);
          var setIndexEml = 10;
          if (oCell.getProperty("InOut") === true) {

            setIndexEml = 8;
          } else if (oCell.getProperty("InOut") === false) {
            if (oCell.getProperty("ScreenType") === "02") {
              setIndexEml = 11;
            } else if (oCell.getProperty("ScreenType") === "01") {
              setIndexEml = 10;
            }
          }

          // if (sSetType === "EditPath") {
          //   batchForm = Fragment.byId(
          //     this.createId("addBatchDialog"),
          //     "ListDialog"
          //   );

          //   getContent = batchForm.getItems()[sSetPath.match(/(\d+)/)[0]].getContent()[0];

          // } else if (sSetType === "Edit") {
          //   batchForm = Fragment.byId(
          //     this.createId("BatchDialog"),
          //     "batchForm"
          //   );
          //   getContent = batchForm;
          // }




          //   getUnitSel.setModel(unitModel, "UniList");
          //   getUnitConvert = await this._setUnit(sSelected.ProductCode, "Add", sGetObj);


          // await this._setUnit(oCell.getObject().Material, "Edit");

          this._BatchDialog.then(
            function (oDialog) {
              this.oBatchDialog = oDialog;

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
              oDialog.setModel(oDialogModel);
              oDialog.setModel(oCell.sPath, "Path");
              const getUnitSel = this._GetElementUnit(batchForm, 0, setIndexEml);
              getUnitSel.setModel(unitModel, "UniList");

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
      _onAddNewBatch: function (oEvent) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "ListDialog"
        );
        this._checkValidate(AddbatchForm, "addNew");
      },

      _checkValidate: async function (sForm, sType) {
        //dialog
        var addBatchModel, BatchObj, getContent, UpdateIndex;
        var oModel = this.getView().getModel("Flushing");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var ProductCodeList = oModel.getProperty("/ProductCodeList");
        var ProductCodeGR = oModel.getProperty("/ProductCodeGR");
        var BatchHelpMCH1 = oModel.getProperty("/BatchHelpMCH1");
        var BatchHelpList = oModel.getProperty("/BatchHelpList");
        var StorageListTrue = oModel.getProperty("/StorageListTrue");
        var StorageListFalse = oModel.getProperty("/StorageListFalse");
        var meTerBefore, meTerAfter, Temperature, Qty;
        var matchBatch = [];
        var checkValidate = [];
        var that = this;


        if (sType === "addNew") {
          addBatchModel = this.oBatchDialog.getModel("dialog");
          BatchObj = addBatchModel.getProperty("/listItem");
        } else {
          addBatchModel = this.oBatchDialog.getModel();
          BatchObj = [addBatchModel.getObject("/")];
          console.log(BatchObj)
        }
        Object.entries(BatchObj).forEach(([key, val], index) => {
          if (sType === "addNew") {
            getContent = sForm.getItems()[index].getContent()[0];
            UpdateIndex = index;
          } else {
            getContent = sForm;
            UpdateIndex = 0;
          }
          // var checkMat, checkBatch, checlSloc;


          // if (val.InOut === true) {
          //   checkMat = ProductCodeGR.find(obj => obj.ProductCode === val.Material);
          // } else if (val.InOut === false) {
          //   checkMat = ProductCodeList.find(obj => obj.ProductCode === val.Material);
          // }

          if (val.Material !== "") {
            this._FormElement(getContent, 0, 1).getAggregation("items")[0].setValueState("None");
            checkValidate.push(true);
            // if (checkMat) {
            //   this._FormElement(getContent, 0, 1).getAggregation("items")[0].setValueState("None");
            //   checkValidate.push(true);
            // } else {
            //   checkValidate.push(false);
            //   this._FormElement(getContent, 0, 1).getAggregation("items")[0].setValueState("Error");
            //   this._FormElement(getContent, 0, 1).getAggregation("items")[0].setValueStateText("ไม่มี Material. นี้ในรายการ");

            // }
          } else {
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 1).getAggregation("items")[0],
                "string",
                val.Material,
                "โปรดระบุ Material"
              )
            );

          }

          if (val.Location !== "") {
            if (val.InOut === false) {
              // if (val.BatchFlag === true) {

              //   checlSloc = StorageListTrue.find(obj => obj.StorageLocation === val.Location);
              // } else if (val.BatchFlag === false) {
              //   checlSloc = StorageListFalse.find(obj => obj.StorageLocation === val.Location);
              // }

              // if (checlSloc) {
              //   checkValidate.push(true);
              //   this._FormElement(getContent, 0, 2).setValueState("None");
              // } else {
              //   checkValidate.push(false);
              //   this._FormElement(getContent, 0, 2).setValueState("Error");
              //   this._FormElement(getContent, 0, 2).setValueStateText("ไม่มี Location. นี้ในรายการ");
              // }
              checkValidate.push(true);
              this._FormElement(getContent, 0, 2).setValueState("None");
            }


          } else {
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 2),
                "string",
                val.Location,
                "โปรดระบุ Storage Location"
              )
            );

          }


          if (val.BatchFlag === true) {
            if (val.Batch !== "") {
              if (val.InOut === true) {
                this._FormElement(getContent, 0, 3).setValueState("None");
                checkValidate.push(true);
                // checkBatch = BatchHelpMCH1.find(obj => obj.Batch === val.Batch);
                // if (checkBatch) {
                //   this._FormElement(getContent, 0, 3).setValueState("None");
                //   checkValidate.push(true);
                // } else {


                // }
                if (val.Batch.toUpperCase() === "N/A") {
                  this._FormElement(getContent, 0, 3).setValueState("None");
                  checkValidate.push(true);
                } else {
                  // matchBatch.push(val);

                }
              } else if (val.InOut === false) {
                this._FormElement(getContent, 0, 3).setValueState("None");
                checkValidate.push(true);
                // checkBatch = BatchHelpList.find(obj => obj.Batch === val.Batch);
                // if (checkBatch) {
                //   this._FormElement(getContent, 0, 3).setValueState("None");
                //   checkValidate.push(true);
                // } else {
                //   checkValidate.push(
                //     this._returnValidate(
                //       this._FormElement(getContent, 0, 3),
                //       "string",
                //       "",
                //       "ไม่มี Batch No. นี้ในรายการ"
                //     )
                //   );
                // }
                // checkValidate.push(
                //   this._returnValidate(
                //     this._FormElement(getContent, 0, 3),
                //     "string",
                //     "",
                //     "ไม่มี Batch No. นี้ในรายการ"
                //   )
                // );
              }
            } else {
              checkValidate.push(
                this._returnValidate(
                  this._FormElement(getContent, 0, 3),
                  "string",
                  val.Batch,
                  "โปรดระบุ Batch No."
                )
              );
            }

          } else {

          }



          if (val.InOut === false && val.ScreenType === "02") {
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 9),
                "number",
                val.MeterAfter,
                "After Used"
              )
            );
            if (parseInt(val.MeterBefore) > 0 && parseInt(val.MeterAfter) === 0) {
              this._FormElement(getContent, 0, 8).setValueState("None");
              checkValidate.push(true);

            } else if (parseInt(val.MeterBefore) === 0) {
              this._FormElement(getContent, 0, 8).setValueState("Error");
              this._FormElement(getContent, 0, 8).setValueStateText(
                "โปรดระบุ  Before Used"
              );
              checkValidate.push(false);

            } else if (parseInt(val.MeterBefore) > 0 && parseInt(val.MeterAfter) > 0) {
              if (parseFloat(val.MeterBefore) > parseFloat(val.MeterAfter)) {
                this._FormElement(getContent, 0, 8).setValueState("Error");
                this._FormElement(getContent, 0, 8).setValueStateText("Before Used ต้องน้อยกว่า  After Used");
                this._FormElement(getContent, 0, 9).setValueState("Error");
                this._FormElement(getContent, 0, 9).setValueStateText("After Used ต้องมากกว่า Before Used ");
                checkValidate.push(false);
              } else {
                this._FormElement(getContent, 0, 8).setValueState("None");
                this._FormElement(getContent, 0, 9).setValueState("None");
                checkValidate.push(true);
              }
            }
            meTerBefore = this._FormElement(getContent, 0, 8);
            meTerAfter = this._FormElement(getContent, 0, 9);
            meTerBefore.onChange();
            meTerAfter.onChange();
          } else if (val.InOut === false && val.ScreenType === "04") {
            Qty = this._FormElement(getContent, 0, 9);
            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 9),
                "number",
                val.Qty,
                "Withdrawal Qty"
              )
            );

            Qty.onChange();
          } else if (val.InOut === true) {
            Qty = this._FormElement(getContent, 0, 7);

            checkValidate.push(
              this._returnValidate(
                this._FormElement(getContent, 0, 7),
                "number",
                val.Qty,
                "Withdrawal Qty"
              )
            );
            Qty.onChange();
          }

        });

        if (matchBatch.length > 0) {

          if (matchBatch.length === matchBatch.length) {
            let formatText = "<ul>";
            matchBatch.forEach(item => {
              formatText += `<li>${item.ItemNo} : ${item.Material}</li>`;
            });
            formatText += "</ul>";
            MessageBox.warning("ไม่มี Batch No. นี้ในรายการ", {
              actions: ["Add", MessageBox.Action.CANCEL],
              emphasizedAction: "Add",
              details: formatText,
              onClose: function (sAction) {
                if (sAction === "Add") {
                  that._createBatch(checkValidate, BatchObj, oModel, addBatchModel, sType, sForm);
                } else {
                }
              }
            });
          }


        } else {
          that._createBatch(checkValidate, BatchObj, oModel, addBatchModel, sType, sForm);
        }
        // 

      },
      _createBatch: async function (sCheckValidate, sBatchObj, sOModel, addBatchModel, sType, sForm) {
        var oModel = sOModel;

        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var BatchObj = sBatchObj;
        var checkValidate = sCheckValidate;
        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (BatchObj.length > 0) {
          if (allTrue) {
            this.oBatchDialog.setBusy(true);

            if (sType === "Edit") {
              var getContent = sForm;
              // var getPath = this.oBatchDialog.getModel("Path");
              Object.entries(BatchObj).forEach(async ([key, val], index) => {
                await this._TimeOutToCalConvert(val, index, sType);

                var getObjectUpdate = this.getDataModel(sType, index);
                getObjectUpdate.EditState = true;

                var getPath = this.oBatchDialog.getModel("Path");
                // sBatchObj[0]["EditState"] = true;
                // sOModel.setProperty(getPath, sBatchObj[0]);

                oModel.setProperty(getPath, getObjectUpdate);

                oModel.refresh(true);
                this.oBatchDialog.setBusy(false);
                this.oBatchDialog.close();

              });

              // if (BatchObj[0].InOut === false && BatchObj[0].ScreenType === "02") {

              //   BatchObj[0]["EditState"] = true;
              //   oModel.setProperty(getPath, BatchObj[0]);
              //   oModel.refresh(true);
              //   this.oBatchDialog.setBusy(false);
              //   this.oBatchDialog.close();
              // } else {
              //   this._FormElement(getContent, 0, 5).onChange();

              //   BatchObj[0]["EditState"] = true;
              //   oModel.setProperty(getPath, BatchObj[0]);
              //   oModel.refresh(true);
              //   this.oBatchDialog.setBusy(false);
              //   this.oBatchDialog.close();
              // }



            } else if (sType === "addNew") {
              var setItemRef;
              var getRefItem = addBatchModel.getProperty("/refItem");

              if (getRefItem !== "Add New") {
                setItemRef = getRefItem;
              } else {
                setItemRef = BatchObj[0].Material + "|" + BatchObj[0].ItemNo;
              }
              Object.entries(BatchObj).forEach(async ([key, val], index) => {
                await this._TimeOutToCalConvert(val, index, sType);

                var getObjectUpdate = this.getDataModel(sType, index);

                getObjectUpdate.RefItem = setItemRef;
                // this._PassValueToCalConvert(val, UpdateIndex, sType);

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
                ComponentList.push(getObjectUpdate);
                this._TempModel.push(getObjectUpdate);
                if (index + 1 === sBatchObj.length) {


                  this._UpdateTemp(this._TempModel);
                  oModel.refresh(true);
                  this.oBatchDialog.setBusy(false);
                  this.oBatchDialog.close();


                }
                // ComponentTemp.push(getObjectUpdate);
              });
              // this._UpdateTemp(ComponentTemp);
              // oModel.refresh(true);
              // this.oBatchDialog.close();
            }
            // oModel.refresh(true);
            // this.oBatchDialog.close();
            // this.oBatchDialog.destroy();
            // oModel.refresh(true);
            // this.oBatchDialog.close();

            // oModel.refresh(true);
          }
        } else {
          MessageBox.warning("โปรดทำการสร้าง Item ก่อน Add")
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
            sElment.setValueStateText(sText);
            result = false;
          }
        } else if (sType === "number") {
          if (
            Number.isInteger(parseFloat(sVal)) == true ||
            Number.isFinite(parseFloat(sVal)) == true
          ) {
            sElment.setValueState("None");
            result = true;
            // if(parseFloat(sVal) === 0){
            //   sElment.setValueState("Error");
            //   sElment.setValueStateText("โปรดระบุ " + sText);
            //   result = false;
            // }else{
            //   sElment.setValueState("None");
            //   result = true;
            // }

          } else {
            sElment.setValueState("Error");
            sElment.setValueStateText("โปรดระบุ " + sText);
            result = false;
          }
        }

        return result;
      },
      _FormElement: function (SForm, sIndex1, sIndex2) {
        // 
        var feildElement = SForm.getAggregation("formContainers")
        [sIndex1].getAggregation("formElements")
        [sIndex2].getAggregation("fields")[0];
        return feildElement;
      },
      _GetElementUnit: function (SForm, sIndex1, sIndex2) {
        // 
        var feildElement = SForm.getAggregation("formContainers")
        [sIndex1].getAggregation("formElements")
        [sIndex2].getAggregation("fields")[1];
        return feildElement;
      },

      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },
      _handleEdit: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableFlushing = this.getView().byId("tableFlushing");
        tableFlushing.setMode("MultiSelect");

      },

      _handleDelete: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableFlushing = this.getView().byId("tableFlushing");
        tableFlushing.setMode("Delete");

      },

      onDelete: async function (oEvent) {
        var oModel = this.getView().getModel("Flushing");
        var getNotis = oModel.getProperty("/messageNoti");
        var getDelete = oEvent.getParameters("listItem").listItem;
        var getObject = getDelete.getBindingContext("Flushing").getObject();
        var tempModel = this._TempModel;
        console.log(getObject)
        var that = this;
        if (getObject.temp === true) {
          getObject = getObject;

        } else {
          const BatchStatus = await that.getBatchStatus(getObject.Material, getObject.ScreenType, getObject.ItemNo, false);
          if (BatchStatus.results.length > 0) {
            getObject = BatchStatus.results[0];
          }
        }
        if (getObject.GI === true || getObject.GI_CANCEL === true) {
          MessageBox.warning("รายการนี้มีการนำไปออกเอกสารแล้วไม่สามารถลบได้");
          that._handleRefresh(oModel);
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
                copieObject.Density30 = copieObject.Density30.toString();

                copieObject.DensityLast = copieObject.DensityLast.toString();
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
        var MaterialFilter = [];
        var MatTypeFilter = [];
        var setPath, setType, getObject

        if (sType === "addNew") {
          this.HelpAddNew = oEvent.getSource().getParent().getBindingContext("dialog");
          setPath = this.HelpAddNew.sPath;
          setType = "EditPath";
          getObject = this.getDataModel(setType, setPath);

        } else {
          this.HelpAddNew = "";
          setPath = 0;
          setType = "Edit";
          getObject = this.getDataModel(setType, setPath);
        }
        this.helpFetchBatch(getObject);
        if (getObject.InOut === false) {
          oFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"));

          if (typeof getObject.Location === "undefined") {

          } else {
            if (getObject.Location.length === 0) {

            } else {
              oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, getObject.Location));

            }
          }

          if (getObject.Material === "") {
            oFilter.push(new Filter("ProductCode", FilterOperator.Contains, "***"));
          } else {
            oFilter.push(new Filter("ProductCode", FilterOperator.Contains, getObject.Material));
          }
          MaterialFilter.push(new sap.ui.model.Filter(oFilter, true));
        } else {
          if (this._PassDB.OrderType === "BL01" && this._PassDB.MRPController === "I03") {
            MatTypeFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZR"));
          }
          MatTypeFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZP"));
          MatTypeFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZQ"));
          MatTypeFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZV"));
          MatTypeFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZF"));
          MatTypeFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZU"));
          MatTypeFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZT"));
          MaterialFilter.push(new sap.ui.model.Filter(MatTypeFilter, true));

        }
        var sInputValue = oEvent.getSource().getValue();
        if (getObject.InOut === true) {
          this._BatchMCH1Dialog.then(function (oDialog) {
            oDialog.getBinding("items").filter(MaterialFilter, true);
            oDialog.open(sInputValue);
          });
        } else if (getObject.InOut === false) {
          this._BatchNoDialog.then(function (oDialog) {
            oDialog.getBinding("items").filter(MaterialFilter, true);
            oDialog.open(sInputValue);
          });
        }

      },
      onValueHelpStorage: function (oEvent, sType) {
        var setPath, setType, getObject;
        var oFilter = [];
        if (sType === "addNew") {
          this.HelpAddNew = oEvent.getSource().getParent().getBindingContext("dialog");
          setPath = this.HelpAddNew.sPath;
          setType = "EditPath";
          getObject = this.getDataModel(setType, setPath);

        } else {
          this.HelpAddNew = "";
          setPath = 0;
          setType = "Edit";
          getObject = this.getDataModel(setType, setPath);
        }
        this.helpFetchSloc(getObject);
        if (getObject.InOut === false) {
          oFilter.push(new Filter("ProductCode", FilterOperator.Contains, getObject.Material));
          oFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"));
        } else {
        }

        var sInputValue = oEvent.getSource().getValue();
        if (getObject.InOut === true) {
          this._StroageDialogGR.then(function (oDialog) {
            oDialog.getBinding("items").filter(oFilter);
            oDialog.open(sInputValue);
          });
        } else if (getObject.InOut === false) {
          this._StroageDialog.then(function (oDialog) {
            oDialog.getBinding("items").filter(oFilter);
            oDialog.open(sInputValue);
          });
        }
      },
      onValueHelpProductCode: function (oEvent, sType) {
        var oModel = this.getView().getModel("Flushing");
        var getCodeGR = oModel.getProperty("/ProductCodeGR");

        var setPath, setType, getObject;
        var oFilter = [];
        var MaterialFilter = [];
        var MatTypeFilter = [];
        if (sType === "addNew") {
          this.HelpAddNew = oEvent.getSource().getParent().getBindingContext("dialog");
          setPath = this.HelpAddNew.sPath;
          setType = "EditPath";
          getObject = this.getDataModel(setType, setPath);


        } else {
          this.HelpAddNew = "";
          setPath = 0;
          setType = "Edit";
          getObject = this.getDataModel(setType, setPath);
        }
        this.helpFetchMat(getObject);
        console.log(getCodeGR)
        if (getCodeGR.length > 0) {
          if (getObject.InOut === true) {
            MaterialFilter.push(new Filter("InOut", FilterOperator.EQ, "1"));
          } else {
            MaterialFilter.push(new Filter("InOut", FilterOperator.EQ, "2"));
          }
          // MaterialFilter.push(new Filter("InOut", FilterOperator.EQ, "1"));

        } else {
          if (getObject.InOut === true) {

            if (this._PassDB.OrderType === "BL01" && this._PassDB.MRPController === "I03") {
              MatTypeFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZR"));
            }
            MatTypeFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZP"));
            MatTypeFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZQ"));
            MatTypeFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZV"));
            MatTypeFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZF"));
            MatTypeFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZU"));
            MatTypeFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZT"));
            MaterialFilter.push(new sap.ui.model.Filter(MatTypeFilter, true));



          } else {
            MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZI"));
            MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZR"));
            MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZJ"));
            MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZF"));
          }
        }



        var sInputValue = oEvent.getSource().getValue();
        this._ProductCodeDialog.then(function (oDialog) {

          // MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));
          // oDialog.getBinding("items").filter(oFilter, true);
          oDialog.getBinding("items").filter(MaterialFilter, true);
          oDialog.open(sInputValue);
        });
      },
      removeDuplicateObjects: function (arr) {
        return arr.filter((obj, index, self) => {
          return index === self.findIndex((o) => o.UoM === obj.UoM);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var oModel = this.getView().getModel("Flushing");
        var getCodeGR = oModel.getProperty("/ProductCodeGR");
        var setPath, setType, getObject;
        if (this.HelpAddNew) {
          setPath = this.HelpAddNew.sPath;
          setType = "EditPath";
          getObject = this.getDataModel(setType, setPath);


        } else {
          setPath = 0;
          setType = "Edit";
          getObject = this.getDataModel(setType, setPath);
        }

        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        var MatTyepFilter = [];
        var MaterialFilter = [];

        if (oDailogName == "Stroage") {
          if (getObject.InOut === false) {
            oFilter.push(new Filter("Description", FilterOperator.Contains, sValue))
            oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
            MaterialFilter.push(new Filter("ProductCode", FilterOperator.EQ, getObject.Material))
          } else {
            oFilter.push(new Filter("Description", FilterOperator.Contains, sValue))
            oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));

          }

        } else if (oDailogName == "Batch") {
          if (getObject.InOut === false) {
            oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue))
            oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
            oFilter.push(new Filter("Description", FilterOperator.Contains, sValue));
            MaterialFilter.push(new Filter("ProductCode", FilterOperator.EQ, getObject.Material))
            MaterialFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"))
          } else {

          }
        } else if (oDailogName == "Code") {
          if (getCodeGR.length > 0) {
            if (getObject.InOut === true) {
              MaterialFilter.push(new Filter("InOut", FilterOperator.EQ, "1"));
            } else {
              MaterialFilter.push(new Filter("InOut", FilterOperator.EQ, "2"));
            }
          } else {
            if (getObject.InOut === true) {

              if (this._PassDB.OrderType === "BL01" && this._PassDB.MRPController === "I03") {
                MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZR"));
              }
              MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZP"));
              MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZQ"));
              MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZV"));
              MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZF"));
              MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZU"));
              MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZT"));



            } else {
              MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZI"));
              MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZR"));
              MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZJ"));
              MaterialFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZF"));

            }
          }

          oFilter.push(new Filter("ProductDesc", FilterOperator.Contains, sValue));
          oFilter.push(new Filter("ProductCode", FilterOperator.Contains, sValue));
        } else if (oDailogName === "BatchMCH1") {
          if (this._PassDB.OrderType === "BL01" && this._PassDB.MRPController === "I03") {
            MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZR"));
          }
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZP"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZQ"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZV"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZF"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZU"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZT"));

          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue))
          // oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
          // oFilter.push(new Filter("Description", FilterOperator.Contains, sValue));

        }
        MaterialFilter.push(new sap.ui.model.Filter(oFilter, false), new sap.ui.model.Filter(MatTyepFilter, true));
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(MaterialFilter, true);
      },
      _getNewStructure: async function (sDailogName, sSetType, sSetPath, sGetObj, sSelected) {
        var batchForm, getContent;

        // 
        // 
        // _FormElement
        if (sSetType === "EditPath" || sSetType === "addNew") {
          batchForm = Fragment.byId(
            this.createId("addBatchDialog"),
            "ListDialog"
          );
          var setIndexSelect = 0;
          if (sSetType === "EditPath") {
            setIndexSelect = sSetPath.match(/(\d+)/)[0];
          } else if (sSetType === "addNew") {
            setIndexSelect = sSetPath;
          }

          getContent = batchForm.getItems()[setIndexSelect].getContent()[0];

        } else if (sSetType === "Edit") {
          batchForm = Fragment.byId(
            this.createId("BatchDialog"),
            "batchForm"
          );
          getContent = batchForm;
        }


        var oModel = this.getView().getModel("Flushing");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var getModel = this.getDataModel(sSetType, sSetPath);
        var getUnitConvert, getDen;
        var getUnitList = await this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", sSelected.ProductCode),
        ]);

        var setIndexElm = 10;
        if (getModel.InOut === true) {
          setIndexElm = 8;
        } else if (getModel.InOut === false) {
          if (getModel.ScreenType === "01") {
            setIndexElm = 10;
          } else if (getModel.ScreenType === "02") {
            setIndexElm = 11;
          }
        }

        const getUnitSel = this._GetElementUnit(getContent, 0, setIndexElm);

        const uniqueArray = this.removeDuplicateObjects(getUnitList.results);
        if (sDailogName === "Code") {
          this.upDateModel(sSetType, sSetPath, "Material", sSelected.ProductCode);
          this.upDateModel(sSetType, sSetPath, "BatchFlag", sSelected.BatchFlag);
          this.upDateModel(sSetType, sSetPath, "MRPController", sSelected.MRPController);
          this.upDateModel(sSetType, sSetPath, "ProdnSup", sSelected.ProdnSup);
          this.upDateModel(sSetType, sSetPath, "MatGrp", sSelected.MatGrp);
          this.upDateModel(sSetType, sSetPath, "CWM", sSelected.CWM);
          this.upDateModel(sSetType, sSetPath, "Unit", sSelected.Unit);
          this.upDateModel(sSetType, sSetPath, "SelectUnit", sSelected.Unit);
          this.upDateModel(sSetType, sSetPath, "BaseUnit", sSelected.Unit);
          if (sSelected.BatchFlag === false) {
            if (sSelected.CWM === true) {
              this.upDateModel(sSetType, sSetPath, "ParallelUoM", "KG");

              // this.upDateModel(sSetType, sSetPath, "ParallelUoM", sSelected.UoMParallel);
              // this.upDateModel(sSetType, sSetPath, "ConvertUnit", "");
            } else {
              this.upDateModel(sSetType, sSetPath, "ConvertUnit", sSelected.Unit);

            }

          }
          //  getDen = await this.findDensity(getModel.Material,getModel.Plant,getModel.Batch);
          //  this.upDateModel(sSetType, sSetPath, "Density", getDen);
          // this.upDateModel(sSetType, sSetPath, "BaseUnit", sSelected.BaseUnit);
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === sSelected.ProductCode
          );
          console.log(filteredProducts)

          var unitModel = new sap.ui.model.json.JSONModel(uniqueArray);
          var getConvertUnit = uniqueArray.find((obj) => obj.UoM !== sSelected.Unit);
          var getConvertUniqUnit = uniqueArray.find((obj) => obj.UoM !== sSelected.BaseUnit && obj.UoM !== "KG");
          var setUnitConvert;
          if (getConvertUniqUnit) {
            setUnitConvert = getConvertUniqUnit.UoM;
          } else {
            setUnitConvert = getConvertUnit.UoM;
          }

          getUnitSel.setModel(unitModel, "UniList");




          // helpFetchSloc
          this.helpFetchMat(sGetObj);
          this.helpFetchSloc(sGetObj);

        } else if (sDailogName === "Stroage") {
          this.upDateModel(sSetType, sSetPath, "Location", sSelected.StorageLocation);
          if (getModel.BatchFlag === false && getModel.InOut === false) {
            this.upDateModel(sSetType, sSetPath, "OnHand", sSelected.URStock);
            this.upDateModel(sSetType, sSetPath, "RemainStock", sSelected.RemainStock);
            this.upDateModel(sSetType, sSetPath, "RemainStockParrallel", sSelected.RemainStockParrallel);
          }
        } else if (sDailogName == "Batch") {
          this.upDateModel(sSetType, sSetPath, "Batch", sSelected.Batch);
          this.upDateModel(sSetType, sSetPath, "OnHand", sSelected.URStock);
          this.upDateModel(sSetType, sSetPath, "RemainStock", sSelected.RemainStock);
          this.upDateModel(sSetType, sSetPath, "RemainStockParrallel", sSelected.RemainStockParrallel);
          this.upDateModel(sSetType, sSetPath, "SupplierBatch", sSelected.SupplierBatch);



          // getDen = await this.findDensity(getModel.Material,getModel.Plant,getModel.Batch);
          // this.upDateModel(sSetType, sSetPath, "Density", getDen);
          if (sSetType === "EditPath") {
            this.upDateModel(sSetType, sSetPath, "Material", sSelected.ProductCode);
            this.upDateModel(sSetType, sSetPath, "Location", sSelected.StorageLocation);
          }


          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === sSelected.ProductCode
          );

          if (filteredProducts) {
            this.upDateModel(sSetType, sSetPath, "BatchFlag", filteredProducts.BatchFlag);
            this.upDateModel(sSetType, sSetPath, "MRPController", filteredProducts.MRPController);
            this.upDateModel(sSetType, sSetPath, "ProdnSup", filteredProducts.ProdnSup);
            this.upDateModel(sSetType, sSetPath, "MatGrp", filteredProducts.MatGrp);
            this.upDateModel(sSetType, sSetPath, "CWM", filteredProducts.CWM);
            this.upDateModel(sSetType, sSetPath, "Unit", filteredProducts.Unit);
            this.upDateModel(sSetType, sSetPath, "BaseUnit", filteredProducts.Unit);
            this.upDateModel(sSetType, sSetPath, "SelectUnit", filteredProducts.Unit);
            if (filteredProducts.CWM === true && sSelected.UoMParallel === "KG") {
              this.upDateModel(sSetType, sSetPath, "ParallelUoM", sSelected.UoMParallel);
              this.upDateModel(sSetType, sSetPath, "ConvertUnit", "");
            } else {
              this.upDateModel(sSetType, sSetPath, "ConvertUnit", "");
              getUnitConvert = await this._setUnit(sSelected.ProductCode, "Add", sGetObj);
            }



            this.helpFetchMat(sGetObj);
            this.helpFetchSloc(sGetObj);
            this.helpFetchBatch(sGetObj);

          }
        } else if (sDailogName === "BatchMCH1") {
          this.helpFetchBatch(sGetObj);
          this.upDateModel(sSetType, sSetPath, "Batch", sSelected.Batch);
          if (sSetType === "EditPath") {
            // this.upDateModel(sSetType, sSetPath, "Material", sSelected.ProductCode);
            // this.upDateModel(sSetType, sSetPath, "Location", sSelected.StorageLocation);
          }
          // this.upDateModel(sSetType, sSetPath, "Unit", sSelected.UoM);
          // this.upDateModel(sSetType, sSetPath, "BaseUnit", sSelected.UoM);
          // this.upDateModel(sSetType, sSetPath, "SelectUnit", sSelected.UoM);


        }
        var getDen30 = await this.Density30(getModel.Material, getModel.Plant, getModel.Batch);
        if (getDen30) {
          this.upDateModel(sSetType, sSetPath, "Density30", getDen30);

        }


        this._PassValueToCalConvert(getModel, sSetPath, sSetType);

      },
      _onFilterConfirm: async function (oEvent, oDailogName) {

        var oSelectedItem = oEvent.getParameter("selectedContexts");
        var setUnit, getDen, getObject, setPath, setType;
        if (typeof this.oBatchDialog !== "undefined") {
        }
        if (oSelectedItem) {
          var getSelected = oSelectedItem[0].getObject();

          if (this.HelpAddNew) {
            setPath = this.HelpAddNew.sPath;
            setType = "EditPath";
            getObject = this.getDataModel(setType, setPath);

          } else {
            setPath = 0;
            setType = "Edit";
            getObject = this.getDataModel(setType, setPath);

          }

          oEvent.getSource().getBinding("items").filter([]);
          this._getNewStructure(oDailogName, setType, setPath, getObject, getSelected);
        }

        if (!oSelectedItem) {
          return;
        }

        // if (getObject.InOut === false && getObject.ScreenType === "02") {

        // }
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

        var getObject = this.getDataModel(sType, sIndex);
        var oModel = this.getView().getModel("Flushing");
        var productCodeList = oModel.getProperty("/ProductCodeList");
        var ProductCodeGI = oModel.getProperty("/ProductCodeGI");
        var ProductCodeGR = oModel.getProperty("/ProductCodeGR");

        var filteredProducts;
        if (getObject.InOut === true) {
          filteredProducts = ProductCodeGR.find(
            (product) => product.ProductCode === getInputValue
          );

        } else if (getObject.InOut === false) {
          filteredProducts = ProductCodeGI.find(
            (product) => product.ProductCode === getInputValue
          );
        }
        if (filteredProducts) {
          oInput.setValueState("None");
          this._getNewStructure("Code", sType, sIndex, getObject, filteredProducts);
        } else {
          // oInput.setValueState("Error");
          // oInput.setValueStateText("ไม่มี Material. นี้");
          this.upDateModel(sType, sIndex, "Material", getInputValue);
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

        var oModel = this.getView().getModel("Flushing");
        var StorageListTrue = oModel.getProperty("/StorageListTrue");
        var StorageListFalse = oModel.getProperty("/StorageListFalse");
        var StorageListGI = oModel.getProperty("/StorageList");
        var StorageListGR = oModel.getProperty("/StorageListGR");
        var getObject = this.getDataModel(sType, sIndex);
        var filterStorage;
        if (getObject.InOut === true) {

          filterStorage = StorageListGR.find(
            (product) => product.StorageLocation === getInputValue
          );

        } else if (getObject.InOut === false) {
          if (getObject.BatchFlag === true) {

            filterStorage = StorageListTrue.find(
              (product) => product.StorageLocation === getInputValue
            );
          } else if (getObject.BatchFlag === false) {
            filterStorage = StorageListFalse.find(
              (product) => product.StorageLocation === getInputValue
            );

          }

          // setSuggest = {
          //   path: "Flushing>/StorageList",
          //   template: new sap.ui.core.Item({
          //     text: "{Flushing>StorageLocation}",
          //   }),
          // };
        }
        if (filterStorage) {
          oInput.setValueState("None");
          this._getNewStructure("Stroage", sType, sIndex, getObject, filterStorage);


        } else {
          // oInput.setValueState("Error");
          // oInput.setValueStateText("ไม่มี Location นี้");
          this.upDateModel(sType, sIndex, "Location", getInputValue);
        }

        // var getObject = this.getDataModel(sType, sIndex);

      },
      onChangeBatch: async function (oEvent, sType, sIndex) {
        var oInput = oEvent.getSource();
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          // BatchMCH1
          getInputValue = oEvent.getParameter("value");
          getInputValue = getInputValue.toUpperCase();
          oInput.setValue(getInputValue);
        }

        var getObject = this.getDataModel(sType, sIndex);
        var oModel = this.getView().getModel("Flushing");
        var BatchList = oModel.getProperty("/BatchHelpList");
        var BatchListGR = oModel.getProperty("/BatchHelpMCH1");
        var filteredBatchLists, BatchPara;

        if (getObject.InOut === true) {
          BatchPara = "BatchMCH1";
          filteredBatchLists = BatchListGR.find(
            (product) => product.Batch === getInputValue
          );
          // setSuggest = {
          //   path: "Flushing>/BatchHelpMCH1",
          //   template: new sap.ui.core.Item({
          //     text: "{Flushing>Batch}",
          //   }),
          // };
        } else if (getObject.InOut === false) {
          BatchPara = "Batch";
          filteredBatchLists = BatchList.find(
            (product) => product.Batch === getInputValue
          );
          // setSuggest = {
          //   path: "Flushing>/BatchHelpList",
          //   template: new sap.ui.core.Item({
          //     text: "{Flushing>Batch}",
          //   }),
          // };

        }
        if (filteredBatchLists) {
          this._getNewStructure(BatchPara, sType, sIndex, getObject, filteredBatchLists);
          oInput.setValueState("None");
        } else {
          this.upDateModel(sType, sIndex, "Batch", getInputValue);

          if (getObject.InOut === true) {
            oInput.setValueState("None");
          } else if (getObject.InOut === false) {
            // oInput.setValueState("Error");
            // oInput.setValueStateText("ไม่มี Batch นี้");
          }

          // if (getInputValue) {
          //   // callFunction.upDateModel(this.oBatchDialog, sType, sIndex, "Batch", getInputValue.toUpperCase());

          // }
        }
        this._PassValueToCalConvert(getObject, sIndex, sType);
      },
      onSuggestLocation: function (oEvent, sType, sIndex) {
        var getObject = this.getDataModel(sType, sIndex);
        var sTerm = oEvent.getParameter("suggestValue");
        var aFilters = [];
        this.helpFetchSloc(getObject);
        if (getObject.InOut === false) {
          if (getObject.Material) {
            aFilters.push(new Filter("ProductCode", FilterOperator.EQ, getObject.Material));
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
      onSuggestMaterial: function (oEvent, sType, sIndex) {
        var oModel = this.getView().getModel("Flushing");
        var getCodeGR = oModel.getProperty("/ProductCodeGR");
        var getObject = this.getDataModel(sType, sIndex);
        this.helpFetchMat(getObject);
        var oFilter = [];
        var MatTyepFilter = [];
        var MaterialFilter = [];
        if (getCodeGR.length > 0) {
          if (getObject.InOut === true) {
            MatTyepFilter.push(new Filter("InOut", FilterOperator.EQ, "1"));
          } else {
            MatTyepFilter.push(new Filter("InOut", FilterOperator.EQ, "2"));
          }

        } else {
          if (getObject.InOut === true) {

            if (this._PassDB.OrderType === "BL01" && this._PassDB.MRPController === "I03") {
              MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZR"));
            }
            MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZP"));
            MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZQ"));
            MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZV"));
            MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZF"));
            MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZU"));
            MatTyepFilter.push(new Filter("MatType", FilterOperator.NotStartsWith, "ZT"));


          } else {
            MatTyepFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZI"));
            MatTyepFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZR"));
            MatTyepFilter.push(new Filter("MatType", FilterOperator.StartsWith, "ZJ"));
          }
        }



        oEvent.getSource().getBinding("suggestionItems").filter(MatTyepFilter);
      },
      onSuggestBatch: function (oEvent, sType, sIndex) {
        var getObject = this.getDataModel(sType, sIndex);
        this.helpFetchBatch(getObject);
        var sTerm = oEvent.getParameter("suggestValue");
        var aFilters = [];
        var MatTyepFilter = [];
        if (getObject.InOut === false) {
          aFilters.push(new Filter("ProductCode", FilterOperator.EQ, getObject.Material));

          if (getObject.Location) {
            aFilters.push(
              new Filter("StorageLocation", FilterOperator.EQ, getObject.Location)
            );
          } else {
            aFilters.push(
              new Filter("StorageLocation", FilterOperator.Contains, getObject.Location)
            );
          }
          aFilters.push(new Filter("URStock", FilterOperator.NE, "0.000"));
        } else if (getObject.InOut === true) {
          if (this._PassDB.OrderType === "BL01" && this._PassDB.MRPController === "I03") {
            aFilters.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZR"));
          }
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZP"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZQ"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZV"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZF"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZU"));
          MatTyepFilter.push(new Filter("MaterialType", FilterOperator.NotStartsWith, "ZT"));

          aFilters.push(new sap.ui.model.Filter(MatTyepFilter, true));
        }

        if (sTerm) {
          aFilters.push(new Filter("Batch", FilterOperator.Contains, sTerm));
        }
        oEvent.getSource().getBinding("suggestionItems").filter(aFilters);
      },
      _setUnit: async function (sProductCode, sType, sObj) {
        var oModel = this.getView().getModel("Flushing");
        var getUnit = await this.fetchOdata("MatAddUoMSet", [
          new Filter("Material", "EQ", sProductCode),
        ]);
        if (getUnit.results) {
          const uniqueArray = this.removeDuplicateObjects(getUnit.results);
          oModel.setProperty("/unitList", uniqueArray);
          if (sType === "Add") {
            sObj.ParallelUoM = "";
            sObj.ConvertUnit = "";
            var getUoM = uniqueArray.find((obj) => obj.UoM === "KG");
            var getConvertList = uniqueArray.find((obj) => obj.UoM !== sObj.Unit);

            if (sObj.CWM === true) {
              if (getUoM) {
                sObj.ParallelUoM = getUoM.UoM;
              } else {
                if (getConvertList) {
                  sObj.ConvertUnit = getConvertList.UoM;
                }
              }

            } else {
              if (getConvertList) {
                if (sObj.Unit === getConvertList.UoM) {
                } else {
                  sObj.ConvertUnit = getConvertList.UoM;
                }
              }
            }
          }
          oModel.refresh(true);
          return getUnit;
        }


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
      _handleCancelApprove: function (oEvent) {
        var oTable = this.getView().byId("tableFlushing");
        var aSelectedItems = oTable.getSelectedItems();
        aSelectedItems.forEach(function (oItem) { });
      },
      // _handleDelete: async function (oEvent) {
      //   var that = this;
      //   MessageBox.warning("คุณแน่ใจที่จะลบรายการที่เลือก", {
      //     actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
      //     emphasizedAction: MessageBox.Action.OK,
      //     onClose: function (sAction) {
      //       if (sAction === "OK") {
      //         that._handleUpdateOdata("Delete");
      //       }
      //     },
      //   });
      // },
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
         await this.onSelectionChange(oTable);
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
            copieObject.Density30 = copieObject.Density30.toString();

            copieObject.OnHand = copieObject.OnHand.toString();
            copieObject.DensityLast = copieObject.DensityLast.toString();
            copieObject.QtyObsBefore = copieObject.QtyObsBefore.toString();
            copieObject.QtyObsAfter = copieObject.QtyObsAfter.toString();
            copieObject.RemainStock = copieObject.RemainStock.toString();
            copieObject.RemainStockParrallel = copieObject.RemainStockParrallel.toString();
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
                } else {
                  if (copieObject.CWM === true) {
                    if (copieObject.ParallelUoM && parseFloat(copieObject.ParallelQty) === 0) {
                      if (copieObject.Batch === "N/A") {
                        UpdateList.push(copieObject);
                      } else {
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
                      }

                    } else if (parseFloat(copieObject.Qty) === 0) {
                      if (copieObject.ScreenType === "02" && copieObject.InOut === false) {
                        UpdateList.push(copieObject);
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
                      UpdateList.push(copieObject);
                    }
                  } else {
                    if (parseFloat(copieObject.Qty) === 0) {
                      if (copieObject.ScreenType === "02" && copieObject.InOut === false) {
                        UpdateList.push(copieObject);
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
                      UpdateList.push(copieObject);
                    }
                    // if(copieObject.ScreenType === "02" && copieObject.InOut === false){
                    //   UpdateList.push(copieObject);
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
                    // delete copieObject.temp;
                    // delete copieObject.CWM;
                    // delete copieObject.BatchFlag;
                    // delete copieObject.EditState;
                    // if (oSelectedObject.temp === true) {
                    //   const indexTemp = ComponentTemp.findIndex(
                    //     (item) => item.ItemNo === oSelectedObject.ItemNo
                    //   );
                    //   ComponentTemp.splice(indexTemp, 1);
                    //   that._UpdateTemp(ComponentTemp);
                    // }
                    // UpdateList.push(copieObject);
                  }

                }
              }
            }
          }
        });



        Promise.all(UpdateList)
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
            } else {
              that._handleRefresh(oModel);
            }
          })
          .catch(function (err) {
            console.error(err);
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
                  // delete item.temp;
                  // delete item.BatchFlag;
                  // delete item.EditState;
                  // delete item.CWM;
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

      FormatterEnabled: async function (sMaterial, sDefault, sType, sIndex) {
        var getObject = this.getDataModel(sType, sIndex);
        console.log(getObject)
        await this.helpFetchMat(getObject);
        if (sMaterial) {
          var oModel = this.getView().getModel("Flushing");
          var productCodeList = oModel.getProperty("/ProductCodeList");
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === sMaterial
          );
          console.log(sMaterial)
          console.log(filteredProducts)
          var result;
          if (filteredProducts) {
            result = filteredProducts.BatchFlag;
          } else {
            result = false;
          }
          // if (sDefault === true) {
          //   result = true
          // } else {

          // }

          return result;
        }
      },
      calculateActual: function (
        sUnit, sBaseUnit, sParallelUoM, sConvertUnit, Before, After, sScreenType, sCWM, sParallelQty, sConvertQty, sIndex, sType
      ) {
        var sum = parseFloat(After) - parseFloat(Before);
        if (isNaN(sum)) {
          sum = 0;
        }
        sum = sum.toFixed(2);
        if (typeof this.oBatchDialog !== "undefined") {
          if (sCWM === true && sParallelUoM === "KG") {
            this.upDateModel(sType, sIndex, "ParallelQty", sum);
            this.upDateModel(sType, sIndex, "Actual", sum);

          } else {
            this.upDateModel(sType, sIndex, "ConvertQty", sum);
            this.upDateModel(sType, sIndex, "Actual", sum);
          }

        }

        return customFormat.FormatCurrency(sum);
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

              resolve(oData.VolumeObs);
            },
            error: (oError) => {
              console.error(oError);
              reject(0);
            },
          });
        });
        var result = await getObs;

        return result;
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
              sGetObj.Unit,
              sGetObj.Material,
              sGetObj.Plant,
              sGetObj.Batch,
              sGetObj.InOut,
              sGetObj.ScreenType,
              sGetObj.SelectUnit,
              sGetObj.BatchFlag,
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
          sGetObj.InOut,
          sGetObj.ScreenType,
          sGetObj.SelectUnit,
          sGetObj.BatchFlag,
          sIndex,
          sType)
      },
      onChange: async function (oEvent, sProperty, sType, sIndex) {

        var inputControl = oEvent.getSource();
        var getLabelText = oEvent.oSource.getLabels()[0].getText();
        var sNewValue = parseFloat(oEvent.getParameter("value"));
        var oBindingContext, BatchObj;
        var getObject = this.getDataModel(sType, sIndex);
        if (getObject.InOut === true) {
          if (sProperty === "Qty") {

          } else if (sProperty === "ParallelQty" || sProperty === "ConvertQty") {
            // this.upDateModel(sType, sIndex, "Qty", "0.000");
          }
          // this._PassValueToCalConvert(getObject, sIndex, sType)
        } else if (getObject.InOut === false) {
          if (getObject.ScreenType === "04") {
            if (sProperty === "Qty") {

            } else if (sProperty === "ParallelQty" || sProperty === "ConvertQty") {
              // this.upDateModel(sType, sIndex, "Qty", "0.000");
            }
            // this._PassValueToCalConvert(getObject, sIndex, sType)
          } else if (getObject.ScreenType === "02") {
            var BeforeModel = parseFloat(getObject.MeterBefore);
            var AfterModel = parseFloat(getObject.MeterAfter);
            if (sProperty === "MeterBefore") {

              // this.upDateModel(sType, sIndex, "MeterBefore", sNewValue);
              if (parseFloat(AfterModel) >= sNewValue) {
                this._PassValueToCalConvert(getObject, sIndex, sType)
                inputControl.setValueState("None");
              } else {
                inputControl.setValueStateText(
                  "Before Used ต้องน้อยกว่า After Used"
                );
                inputControl.setValueState("Error");
              }


            } else if (sProperty === "MeterAfter") {
              // this.upDateModel(sType, sIndex, "MeterAfter", sNewValue);
              if (parseFloat(BeforeModel) <= sNewValue) {
                this._PassValueToCalConvert(getObject, sIndex, sType)
                inputControl.setValueState("None");
              } else {
                inputControl.setValueStateText(
                  "After Used ต้องมากกว่า Before Used"
                );
                inputControl.setValueState("Error");
              }

            } else {
            }

          }
          // inputControl.fireSubmit()
        }
      },
      onSubmit: function (oEvent, sProperty, sType, sIndex) {
        var inputControl = oEvent.getSource();

        var cleanedStr = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
        var sNewValue = parseFloat(cleanedStr).toFixed(3);
        if (isNaN(sNewValue)) {
          sNewValue = 0.000;
        } else {
          sNewValue = sNewValue;
        }
        inputControl.setValue(sNewValue)
        var getObject = this.getDataModel(sType, sIndex);
        if (getObject.InOut === true) {
          if (sProperty === "Qty") {
            this.upDateModel(sType, sIndex, "Qty", sNewValue);
          } else if (sProperty === "ParallelQty") {
            this.upDateModel(sType, sIndex, "ParallelQty", sNewValue);
            // this.upDateModel(sType, sIndex, "Qty", "0.000");
          } else if (sProperty === "ConvertQty") {
            this.upDateModel(sType, sIndex, "ConvertQty", sNewValue);
          }
          this._PassValueToCalConvert(getObject, sIndex, sType)
        } else if (getObject.InOut === false) {
          if (getObject.ScreenType === "04") {
            if (sProperty === "Qty") {
              this.upDateModel(sType, sIndex, "Qty", sNewValue);
            } else if (sProperty === "ParallelQty") {
              this.upDateModel(sType, sIndex, "ParallelQty", sNewValue);
              // this.upDateModel(sType, sIndex, "Qty", "0.000");
            } else if (sProperty === "ConvertQty") {
              this.upDateModel(sType, sIndex, "ConvertQty", sNewValue);
            }
            this._PassValueToCalConvert(getObject, sIndex, sType)
          } else if (getObject.ScreenType === "02") {
            var BeforeModel = parseFloat(getObject.MeterBefore);
            var AfterModel = parseFloat(getObject.MeterAfter);
            if (sProperty === "MeterBefore") {
              this.upDateModel(sType, sIndex, "MeterBefore", sNewValue);
              if (parseFloat(AfterModel) >= sNewValue) {
                this._PassValueToCalConvert(getObject, sIndex, sType)
                inputControl.setValueState("None");
                // inputControl.setEnabled(false);
              } else {
                inputControl.setValueStateText(
                  "Before Used ต้องน้อยกว่า After Used"
                );
                inputControl.setValueState("Error");
                // inputControl.setEnabled(true);
              }


            } else if (sProperty === "MeterAfter") {
              this.upDateModel(sType, sIndex, "MeterAfter", sNewValue);
              if (parseFloat(BeforeModel) <= sNewValue) {
                this._PassValueToCalConvert(getObject, sIndex, sType)
                inputControl.setValueState("None");
              } else {
                inputControl.setValueStateText(
                  "After Used ต้องมากกว่า Before Used"
                );
                inputControl.setValueState("Error");
                // inputControl.setEnabled(true);
              }

            } else {

            }

          }
        }
      },
      onSelectUom: function (oEvent, sContext, sIndex, sType) {
        var selectKey = oEvent.getParameter("selectedItem").getKey();

        // var filteredProducts = this.getCMW(sContext.Material);
        // 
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
              console.error(oError);
              reject("");
            },
          });
        });
        var setLastBatch = await getLastBatch;
        return setLastBatch;
      },
      findDensity: async function (Material, Plant, Batch) {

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


          return Density;
        }
      },
      Density30: async function (sMat, sPlant, sBatch) {

        if (sBatch) {
          var getDensity = new Promise((resolve, reject) => {
            var setPath =
              "/GetDensitySet(Material='" +
              String(sMat) +
              "',Plant='" +
              String(sPlant) +
              "',Batch='" +
              String(sBatch) +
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
          // var Density = await getDensity;
          return Density;
        }
      },
      upDateModel: function (sType, sIndex, sField, sVal) {
        var getModel;

        if (sType === "addNew") {
          getModel = this.oBatchDialog.getModel("dialog");
          getModel.setProperty("/listItem/" + sIndex + "/" + sField, sVal);
        } else if (sType === "Edit") {
          getModel = this.oBatchDialog.getModel();
          getModel.setProperty("/" + sField, sVal);
        } else if (sType === "EditPath") {
          getModel = this.oBatchDialog.getModel("dialog");
          getModel.setProperty(sIndex + "/" + sField, sVal);
        }
      },
      getDataModel: function (sType, sIndex) {
        var getModel;
        if (sType === "addNew" || sType === "New") {
          getModel = this.oBatchDialog.getModel("dialog");
          return getModel.getProperty("/listItem/" + sIndex);

        } else if (sType === "Edit") {

          getModel = this.oBatchDialog.getModel();
          return getModel.getProperty("/");
        } else if (sType === "EditPath") {
          getModel = this.oBatchDialog.getModel("dialog");
          return getModel.getProperty(sIndex + "/");
        }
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
        sInOut,
        sScreenType,
        sSelectUnit,
        sBatchFlag,
        sIndex,
        sType
      ) {

        var setQty, setUnitIn, setUnitOut;
        if (sInOut === true) {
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
            setQty = sQty;
            setUnitIn = sUnit;
            if (sCWM === true && sParallelUoM === "KG") {
              setUnitOut = sParallelUoM;
            } else {
              setUnitOut = sConvertUnit;
            }
          }
        } else if (sInOut === false) {
          if (sScreenType === "04") {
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
            // if (sParallelUoM === sSelectUnit || sSelectUnit === sConvertUnit) {
            //   if (sCWM === true && sParallelUoM === "KG") {
            //     setUnitIn = sParallelUoM
            //     setQty = sParallelQty;
            //   } else {
            //     setUnitIn = sConvertUnit
            //     setQty = sConvertQty;
            //   }
            //   setUnitOut = sUnit
            // } else if (sUnit === sSelectUnit) {
            //   setQty = sQty;
            //   setUnitIn = sUnit;
            //   if (sCWM === true && sParallelUoM === "KG") {
            //     setUnitOut = sParallelUoM;
            //   } else {
            //     setUnitOut = sConvertUnit;
            //   }
            // }
          } else if (sScreenType === "02") {
            if (sCWM === true && sParallelUoM === "KG") {
              setQty = sActual;
              setUnitIn = sParallelUoM;
            } else {
              setQty = sActual;
              setUnitIn = sConvertUnit;
            }

            setUnitOut = sUnit;

          }
        }
        console.log(setUnitOut)
        var conVertUnit = await this.convertUom(
          sMat,
          sPlant,
          sBatch,
          setUnitIn,
          setUnitOut,
          parseFloat(setQty),
          0
        );

        if (typeof this.oBatchDialog !== "undefined" && typeof conVertUnit !== "undefined") {
          if (sInOut === true) {
            if (sParallelUoM === sSelectUnit || sSelectUnit === sConvertUnit) {
              // if (sConvertUnit.length > 0 || sParallelUoM.length > 0) {
              this.upDateModel(sType, sIndex, "Qty", conVertUnit);
              this.upDateModel(sType, sIndex, "Unit", setUnitOut);
              // }


            } else if (sUnit === sSelectUnit) {
              if (sCWM === true && setUnitOut === "KG") {
                this.upDateModel(sType, sIndex, "ParallelUoM", setUnitOut);
                this.upDateModel(sType, sIndex, "ParallelQty", conVertUnit);
                // this.upDateModel(sType, sIndex, "ConvertQty", "0.000");
                // this.upDateModel( sType, sIndex, "ConvertUnit", "");
              } else {
                this.upDateModel(sType, sIndex, "ConvertQty", conVertUnit);
                this.upDateModel(sType, sIndex, "ConvertUnit", setUnitOut);
                // this.upDateModel(sType, sIndex, "ParallelQty", "0.000");
                // this.upDateModel( sType, sIndex, "ParallelUoM", "");
              }
            }
          } else if (sInOut === false) {
            if (sScreenType === "04") {
              if (sCWM === true) {
                if (sParallelUoM === sSelectUnit) {
                  this.upDateModel(sType, sIndex, "Qty", conVertUnit);
                  if (sParallelUoM === sConvertUnit) {
                    this.upDateModel(sType, sIndex, "ConvertQty", "0.000");
                    this.upDateModel(sType, sIndex, "ConvertUnit", "");
                  } else {
                    var conVertQty = await this.convertUom(
                      sMat,
                      sPlant,
                      sBatch,
                      setUnitIn,
                      sConvertUnit,
                      parseFloat(setQty),
                      parseFloat(0),
                    );
                    this.upDateModel(sType, sIndex, "ConvertQty", conVertQty);
                    this.upDateModel(sType, sIndex, "ConvertUnit", sConvertUnit);

                  }
                } else if (sConvertUnit === sSelectUnit) {

                  this.upDateModel(sType, sIndex, "Qty", conVertUnit);
                  if (sConvertUnit === "KG") {
                    this.upDateModel(sType, sIndex, "ConvertQty", "0.000");
                    this.upDateModel(sType, sIndex, "ConvertUnit", "");
                  } else if (sConvertUnit === sUnit) {
                    this.upDateModel(sType, sIndex, "ConvertQty", "0.000");
                    this.upDateModel(sType, sIndex, "ConvertUnit", "");
                  } else {
                    var conVertQty = await this.convertUom(
                      sMat,
                      sPlant,
                      sBatch,
                      setUnitIn,
                      "KG",
                      parseFloat(setQty),
                      parseFloat(0),
                    );
                    this.upDateModel(sType, sIndex, "ParallelQty", conVertQty);
                    this.upDateModel(sType, sIndex, "ParallelUoM", "KG");
                  }

                } else if (sUnit === sSelectUnit) {

                  this.upDateModel(sType, sIndex, "ParallelQty", conVertUnit);
                  this.upDateModel(sType, sIndex, "ParallelUoM", setUnitOut);
                  if (sConvertUnit === "KG") {
                    this.upDateModel(sType, sIndex, "ConvertQty", "0.000");
                    this.upDateModel(sType, sIndex, "ConvertUnit", "");
                  } else if (sConvertUnit === sUnit) {
                    this.upDateModel(sType, sIndex, "ConvertQty", "0.000");
                    this.upDateModel(sType, sIndex, "ConvertUnit", "");
                  } else {

                    var conVertQty = await this.convertUom(
                      sMat,
                      sPlant,
                      sBatch,
                      setUnitIn,
                      sConvertUnit,
                      parseFloat(setQty),
                      parseFloat(0),
                    );
                    if (conVertQty) {
                      this.upDateModel(sType, sIndex, "ConvertQty", conVertQty);
                      this.upDateModel(sType, sIndex, "ConvertUnit", sConvertUnit);
                    }





                  }

                }
              } else if (sCWM === false) {
                this.upDateModel(sType, sIndex, "ParallelQty", "0.000");
                if (sSelectUnit === sConvertUnit) {
                  this.upDateModel(sType, sIndex, "Qty", conVertUnit);
                  this.upDateModel(sType, sIndex, "Unit", setUnitOut);

                } else if (sUnit === sSelectUnit) {
                  this.upDateModel(sType, sIndex, "ConvertQty", conVertUnit);
                  this.upDateModel(sType, sIndex, "ConvertUnit", setUnitOut);
                }
              }
              // if (sParallelUoM === sSelectUnit || sSelectUnit === sConvertUnit) {
              //   this.upDateModel(sType, sIndex, "Qty", conVertUnit);
              //   this.upDateModel(sType, sIndex, "Unit", setUnitOut);

              // } else if (sUnit === sSelectUnit) {
              //   if (sCWM === true && setUnitOut === "KG") {
              //     this.upDateModel(sType, sIndex, "ParallelUoM", setUnitOut);
              //     this.upDateModel(sType, sIndex, "ParallelQty", conVertUnit);
              //   } else {
              //     this.upDateModel(sType, sIndex, "ConvertQty", conVertUnit);
              //     this.upDateModel(sType, sIndex, "ConvertUnit", setUnitOut);
              //   }
              // }
            } else if (sScreenType === "02") {
              this.upDateModel(sType, sIndex, "Qty", conVertUnit);
            }
          }
        }

        // return conVertUnit;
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
        try {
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
              ",DenDV=" +
              true +
              ")";

            this._oModel.read(setPath, {
              method: "GET",
              success: (oData) => {
                console.log(oData)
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
        } catch {
          return "0.000";
        }


      },
      DisplayConvertUnit: function (sCWM, sParallelUnit, sConvertUnit) {

        if (sCWM) {
          var setUnitOut;
          if (sCWM === true) {
            setUnitOut = sParallelUnit;
          } else {
            setUnitOut = sConvertUnit;
          }

          return setUnitOut;
        }
      },
      formatterConvertUnit: function (sCWM, sConvertUnit, sParallelUnit, sBatchFlag) {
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
      visibleFieldInput: function (sProperty, sUse, sInOut, sScreenType, sSelectUnit, sUnit, sParallelUoM, sConvertUnit, sCWM, BatchFlag) {
        var result;
        if (sProperty === "Qty") {
          if (sUse === "Enabled") {
            // result = true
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

            // result = true
            if (sSelectUnit === sConvertUnit) {
              result = true
            } else {
              result = false
            }
          } else if (sUse === "Visible") {
            if (sInOut === false && sScreenType === "02") {
              result = true
            } else {
              result = true;
              // if (sCWM === true && sParallelUoM === "KG") {
              //   result = false
              // }
              // if (sCWM === false && sConvertUnit.length > 0) {
              //   result = true;
              // } else {
              //   result = false;
              // }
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
      },
      visibleConvert: function (sType, sQty, sActual, sConvertQty, sParallelQty, sCWM, sUnit, sBaseUnit, sConvertUnit, sParallelUoM, sInOut, sScreenType, sBatchFlag) {
        var result = 0;
        if (sInOut === false && sScreenType === "02") {
          result = sQty;

        } else {
          if (sType === "ConvertQty") {
            result = sConvertQty;
          } else if (sType === "Parallel") {
            result = sParallelQty;
            // if (sParallelUoM === "KG" && sBatchFlag === true && sCWM === true) {
            //   result = sParallelQty;
            // } else {
            //   result = sConvertQty;
            // }
          }

        }

        return customFormat.FormatCurrency(result);
      },
      _setUnitUom: function (sType, sConvertUnit, sParallelUoM, sCWM, sScreenType, sUnit, sBaseUnit, sBatchFlag) {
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
        // if (sCWM === true && sParallelUoM === "KG") {
        //   result = sParallelUoM;

        // } else {
        //   result = sConvertUnit;

        // }
        return result;
      },
      _setUnitConvert: function (sType, sConvertUnit, sCWM, sScreenType, sUnit, sBaseUnit, sBatchFlag) {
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
      onSelectUnit: function (oEvent, sProperty, sIndex, sType) {
        var getSelectedIndex = oEvent.getSource().getSelectedIndex();
        var getText = oEvent.getSource().getSelectedButton().getText();
        var getObject = this.getDataModel(sType, sIndex);

        if (getSelectedIndex === 0) {
          this.upDateModel(sType, sIndex, "SelectUnit", getObject.Unit);
          // batchDialogModel.setProperty("/SelectUnit", getObj.Unit);
        } else {
          if (getObject.CWM === true && getText === "KG") {
            this.upDateModel(sType, sIndex, "SelectUnit", getObject.ParallelUoM);
            // batchDialogModel.setProperty("/SelectUnit", getObj.ParallelUoM);
          } else if (getText === getObject.Unit) {
            this.upDateModel(sType, sIndex, "SelectUnit", getObject.Unit);
            // batchDialogModel.setProperty("/SelectUnit", getObj.Unit);
          } else {
            this.upDateModel(sType, sIndex, "SelectUnit", getObject.ConvertUnit);
            // batchDialogModel.setProperty("/SelectUnit", getObj.ConvertUnit);

          }
        }
        // if (getSelectedIndex === 0) {
        //   this.upDateModel(sType, sIndex, "SelectUnit", getObject.Unit);
        // } else {
        //   if (getObject.CWM === true && getObject.ParallelUoM === "KG") {
        //     this.upDateModel(sType, sIndex, "SelectUnit", getObject.ParallelUoM);
        //   } else {
        //     this.upDateModel(sType, sIndex, "SelectUnit", getObject.ConvertUnit);
        //   }
        // }
      },
      setSelectUnit: function (sUnit, sConvertUnit, sParallelUoM, sSelectUnit) {
        if (sSelectUnit === sUnit) {
          return 0
        } else if (sSelectUnit === sConvertUnit) {
          return 1
        } else if (sSelectUnit === sParallelUoM) {
          return 2
        }
      },
      _detectBidingID: function (oValForm, oContext, sType, sIndex) {
        var result, oInputHelp;
        var setFlexBox = new sap.m.FlexBox({
          alignItems: "Center",
          justifyContent: "SpaceBetween",
        });

        switch (oValForm.valueID) {
          case "Material":
            // var oModel = this.getView().getModel("Flushing");
            // var getMatGR = oModel.getProperty("/ProductCodeGR");
            // var setSuggestMat;
            // 
            // if (oContext.InOut === true) {
            //   if(getMatGR.length > 0){
            //     setSuggestMat = {
            //       path: "Flushing>/ProductCodeGR",
            //       template: new sap.ui.core.Item({
            //         text: "{Flushing>Material}",
            //       }),
            //     };
            //   }else{
            //     setSuggestMat = {
            //       path: "Flushing>/ProductCodeList",
            //       template: new sap.ui.core.Item({
            //         text: "{Flushing>ProductCode}",
            //       }),
            //     };
            //   }

            // } else if (oContext.InOut === false) {
            //   setSuggestMat = {
            //     path: "Flushing>/ProductCodeList",
            //     template: new sap.ui.core.Item({
            //       text: "{Flushing>ProductCode}",
            //     }),
            //   };

            // }
            oInputHelp = new Input({
              enabled: this.formatEnableRevert(sType),
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "Flushing>/ProductCodeList",
                template: new sap.ui.core.Item({
                  text: "{Flushing>ProductCode}",
                }),
              },
              suggest: function (oEvent) {
                this.onSuggestMaterial(oEvent, sType, sIndex);
              }.bind(this),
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

            var setSwitch = new sap.m.Switch({
              enabled: false,
              state: { path: this.formatPath(sType, "InOut") },
              customTextOn: "IN",
              customTextOff: "OUT",
            });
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
              suggest: function (oEvent) {
                this.onSuggestLocation(oEvent, sType, sIndex);
              }.bind(this),
              valueHelpRequest: function (oEvent) {
                this.onValueHelpStorage(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Location"),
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
            if (oContext.InOut === true) {
              setSuggest = {
                path: "Flushing>/BatchHelpMCH1",
                template: new sap.ui.core.Item({
                  text: "{Flushing>Batch}",
                }),
              };
            } else if (oContext.InOut === false) {
              setSuggest = {
                path: "Flushing>/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{Flushing>Batch}",
                }),
              };

            }
            oInputHelp = new Input({
              enabled: {
                parts: [
                  {
                    path: this.formatPath(sType, "Material"),
                  },
                  {
                    path: this.formatPath(sType, "DeafaultType"),
                  },
                  {
                    value: sType,
                  },
                  {
                    value: sIndex,
                  },

                ],
                formatter: this.FormatterEnabled.bind(this),
              },
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: setSuggest,
              suggest: function (oEvent) {
                this.onSuggestBatch(oEvent, sType, sIndex);
              }.bind(this),

              valueHelpRequest: function (oEvent) {
                this.onValueHelpBatchNo(oEvent, sType);
              }.bind(this),
              value: {
                path: this.formatPath(sType, "Batch"),
              },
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
                    path: this.formatPath(sType, "SupplierBatch"),
                  },
                  editable: true,
                  valueLiveUpdate: true,
                }),
              ],
            });

            break;
          case "Qty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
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
                    path: this.formatPath(sType, "InOut"),
                  },
                  {
                    path: this.formatPath(sType, "ScreenType"),
                  },
                  {
                    path: this.formatPath(sType, "SelectUnit"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelUoM"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertUnit"),
                  },
                  {
                    path: this.formatPath(sType, "CWM"),
                  },
                  {
                    path: this.formatPath(sType, "BatchFlag"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: [
                new Input({
                  value: {
                    path: this.formatPath(sType, "Qty"), type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma(),
                    constraints: customFormat.formatConstraint()
                  },
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'Qty', sType, sIndex);
                  }.bind(this),
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'Qty', sType, sIndex);
                  }.bind(this),
                  // type: "Text",
                  // autocomplete: false,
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
                        path: this.formatPath(sType, "InOut"),
                      },
                      {
                        path: this.formatPath(sType, "ScreenType"),
                      },
                      {
                        path: this.formatPath(sType, "SelectUnit"),
                      },
                      {
                        path: this.formatPath(sType, "Unit"),
                      },
                      {
                        path: this.formatPath(sType, "ParallelUoM"),
                      },
                      {
                        path: this.formatPath(sType, "ConvertUnit"),
                      },
                      {
                        path: this.formatPath(sType, "CWM"),
                      },
                      {
                        path: this.formatPath(sType, "BatchFlag"),
                      },


                    ],
                    formatter: this.visibleFieldInput.bind(this)
                  },
                  description: { path: this.formatPath(sType, "Unit") },
                  fieldWidth: "60%",

                }),
              ],
            });
            break;
          case "RemaiStock":
            // var VisibleRemaiStock;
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
                    parts: [{ path: this.formatPath(sType, "InOut") }, { path: this.formatPath(sType, "ScreenType") }, { path: this.formatPath(sType, "Material") }, { path: this.formatPath(sType, "Batch") }, { path: this.formatPath(sType, "Location") }, { path: this.formatPath(sType, "Actual") }, { path: this.formatPath(sType, "OnHand") }, { path: this.formatPath(sType, "Qty") },
                    { path: this.formatPath(sType, "RemainStock") }, { path: this.formatPath(sType, "RemainStockParrallel") }, { value: sIndex }, { value: sType }
                    ],
                    formatter: async function (sInOut, sScreenType, sMaterial, sBatch, sLocation, sActual, sOnHand, sQty, sRemainStock, sRemainParrallel, sIndex, sType) {
                      var oModel = this.getView().getModel("Flushing");
                      var getListItem = oModel.getProperty("/ComponentList");
                      var sumQty = 0.000, remain = 0.000;
                      // 
                      // getListItem = getListItem.filter(item => item.Material === sMaterial && item.ScreenType === sScreenType && item.InOut === sInOut && item.Batch === sBatch && item.Location === sLocation );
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
                      // if (newList) {
                      if (sScreenType === "04") {
                        // sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);

                        // remain = parseFloat(sQty) + parseFloat(sumQty);
                        remain = parseFloat(sRemainStock) - parseFloat(sQty);
                      } else if (sScreenType === "02") {
                        // sumQty = newList.reduce((accumulator, currentValue) => accumulator + parseFloat(currentValue.Qty), 0);

                        // remain = parseFloat(sQty) + parseFloat(sumQty);
                        remain = parseFloat(sRemainStock) - parseFloat(sQty);
                      }

                      return customFormat.FormatCurrency(remain.toFixed(3));
                      // } else {
                      //   return 0.000;
                      // }

                    }.bind(this),
                  },
                  // valueLiveUpdate: true,
                  enabled: false,
                  description: { path: this.formatPath(sType, "Unit") },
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
            var setFieldConvert = [];
            var convertInput = new Input({
              value: {
                parts: [
                  {
                    value: "ConvertQty",
                  },
                  {
                    path: this.formatPath(sType, "Qty"),
                  },
                  {
                    path: this.formatPath(sType, "Actual"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertQty"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelQty"),
                  },
                  {
                    path: this.formatPath(sType, "CWM"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "BaseUnit"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertUnit"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelUoM"),
                  },
                  {
                    path: this.formatPath(sType, "InOut"),
                  },
                  {
                    path: this.formatPath(sType, "ScreenType"),
                  },
                  {
                    path: this.formatPath(sType, "BatchFlag"),
                  },
                  {
                    value: sIndex,
                  },
                  {
                    value: sType,
                  },
                ],
                formatter: this.visibleConvert.bind(this),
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
              valueLiveUpdate: true,
              enabled: {
                parts: [
                  {
                    value: "ConvertQty",
                  },
                  {
                    value: "Enabled",
                  },
                  {
                    path: this.formatPath(sType, "InOut"),
                  },
                  {
                    path: this.formatPath(sType, "ScreenType"),
                  },
                  {
                    path: this.formatPath(sType, "SelectUnit"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelUoM"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertUnit"),
                  },
                  {
                    path: this.formatPath(sType, "CWM"),
                  },
                  {
                    path: this.formatPath(sType, "BatchFlag"),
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
                  { path: this.formatPath(sType, "ConvertUnit") },
                  { path: this.formatPath(sType, "ParallelUoM") },
                  { path: this.formatPath(sType, "CWM") },
                  { path: this.formatPath(sType, "ScreenType") },
                  { path: this.formatPath(sType, "Unit") },
                  { path: this.formatPath(sType, "BaseUnit") },
                  { path: this.formatPath(sType, "BatchFlag") },
                ],
                formatter: this._setUnitUom.bind(this),
              },
              change: function (oEvent) {
                this.onSelectUom(oEvent, 'ConvertQty', sIndex, sType);
              }.bind(this),
              items: {
                path: "UniList>/",
                template: new sap.ui.core.Item({
                  key: "{UniList>UoM}",
                  text: "{UniList>UoM}",
                }),
              },

            });
            // && oContext.ScreenType === "02"
            // if (oContext.InOut === false ) {
            //   convertInput.bindProperty("description", {
            //     path: this.formatPath(sType, "BaseUnit"),
            //   });
            //   convertInput.setFieldWidth("60%");
            //   setFieldConvert.push(convertInput);
            // } else {
            // }
            convertInput.setLayoutData(
              new GridData({
                span: "XL1 L2 M2 S4",
              })
            );
            setFieldConvert.push(convertInput);
            setFieldConvert.push(convertSelect);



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
                    path: this.formatPath(sType, "InOut"),
                  },
                  {
                    path: this.formatPath(sType, "ScreenType"),
                  },
                  {
                    path: this.formatPath(sType, "SelectUnit"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelUoM"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertUnit"),
                  },
                  {
                    path: this.formatPath(sType, "CWM"),
                  },
                  {
                    path: this.formatPath(sType, "BatchFlag"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: setFieldConvert,
            });
            break;
          case "ParallelQty":
            var setFieldConvert = [];
            var convertInput = new Input({
              value: {
                path: this.formatPath(sType, "ParallelQty"), type: 'sap.ui.model.type.Float',
                formatOptions: customFormat.formatComma(),
                constraints: customFormat.formatConstraint()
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
                    path: this.formatPath(sType, "InOut"),
                  },
                  {
                    path: this.formatPath(sType, "ScreenType"),
                  },
                  {
                    path: this.formatPath(sType, "SelectUnit"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelUoM"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertUnit"),
                  },
                  {
                    path: this.formatPath(sType, "CWM"),
                  },
                  {
                    path: this.formatPath(sType, "BatchFlag"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
            });
            convertInput.bindProperty("description", {
              path: this.formatPath(sType, "ParallelUoM"),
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
                    path: this.formatPath(sType, "InOut"),
                  },
                  {
                    path: this.formatPath(sType, "ScreenType"),
                  },
                  {
                    path: this.formatPath(sType, "SelectUnit"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelUoM"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertUnit"),
                  },
                  {
                    path: this.formatPath(sType, "CWM"),
                  },
                  {
                    path: this.formatPath(sType, "BatchFlag"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              }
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
                    path: this.formatPath(sType, "MeterBefore"), type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma2Digit(),// formatOptions: customFormat.formatComma(),
                    // constraints: customFormat.formatConstraint()
                  },
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'MeterBefore', sType, sIndex);
                  }.bind(this),
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'MeterBefore', sType, sIndex);
                  }.bind(this),
                  // change: function (oEvent) {
                  //   this.onSubmit(oEvent, 'MeterBefore', sType, sIndex);
                  // }.bind(this),
                  // type: "Number",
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
                    path: this.formatPath(sType, "MeterAfter"), type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma2Digit(),// formatOptions: customFormat.formatComma(),
                    // constraints: customFormat.formatConstraint()
                  },
                  // valueLiveUpdate: true,
                  liveChange: function (oEvent) {
                    this.onChange(oEvent, 'MeterAfter', sType, sIndex);
                  }.bind(this),
                  change: function (oEvent) {
                    this.onSubmit(oEvent, 'MeterAfter', sType, sIndex);
                  }.bind(this),
                  // change: function (oEvent) {
                  //   this.onSubmit(oEvent, 'MeterAfter', sType, sIndex);
                  // }.bind(this),
                  // type: "Number",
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
                        path: this.formatPath(sType, "Unit"),
                      },
                      {
                        path: this.formatPath(sType, "BaseUnit"),
                      },
                      {
                        path: this.formatPath(sType, "ParallelUoM"),
                      },
                      {
                        path: this.formatPath(sType, "ConvertUnit"),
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
                        path: this.formatPath(sType, "CWM"),
                      },
                      {
                        path: this.formatPath(sType, "ParallelQty"),
                      },
                      {
                        path: this.formatPath(sType, "ConvertQty"),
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
                  description: { path: this.formatPath(sType, "ParallelUoM") },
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
              fields: new Input({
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

                  ],
                  formatter: this.findDensity.bind(this),
                },
                valueLiveUpdate: true,
                enabled: false,
                // description: { path: callFunction.formatPath("01", sType, "BaseUnit") },
                fieldWidth: "60%",
              }),
            });
            break;
          case "Density30":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: new Input({
                value: {
                  path: this.formatPath(sType, "Density30")
                  // parts: [
                  //   {
                  //     path: this.formatPath(sType, "Material"),
                  //   },
                  //   {
                  //     path: this.formatPath(sType, "Plant"),
                  //   },
                  //   {
                  //     path: this.formatPath(sType, "Batch"),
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
                new sap.m.Select({
                  selectedKey: {
                    path: this.formatPath(sType, "ReasonMvt"),
                  },
                  // change: this.samplingSelect.bind(this),
                  items: {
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
                    path: this.formatPath(sType, "InOut"),
                  },
                  {
                    path: this.formatPath(sType, "ScreenType"),
                  },
                  {
                    path: this.formatPath(sType, "SelectUnit"),
                  },
                  {
                    path: this.formatPath(sType, "Unit"),
                  },
                  {
                    path: this.formatPath(sType, "ParallelUoM"),
                  },
                  {
                    path: this.formatPath(sType, "ConvertUnit"),
                  },
                  {
                    path: this.formatPath(sType, "CWM"),
                  },
                  {
                    path: this.formatPath(sType, "BatchFlag"),
                  },
                ],
                formatter: this.visibleFieldInput.bind(this)
              },
              fields: [
                new sap.m.RadioButtonGroup({
                  selectedIndex: {
                    parts: [{ path: this.formatPath(sType, "Unit") },
                    { path: this.formatPath(sType, "ConvertUnit") },
                    { path: this.formatPath(sType, "ParallelUoM") },
                    { path: this.formatPath(sType, "SelectUnit") }],
                    formatter: this.setSelectUnit.bind(this),
                  },
                  select: function (oEvent) {
                    this.onSelectUnit(oEvent, 'SelectUnit', sIndex, sType);
                  }.bind(this),
                  columns: 1,
                  buttons: [
                    new sap.m.RadioButton({
                      text: { path: this.formatPath(sType, "Unit") },
                    }),
                    new sap.m.RadioButton({
                      text: { path: this.formatPath(sType, "ConvertUnit") },
                      visible: {
                        parts: [
                          { value: "ConvertUnit" },
                          { path: this.formatPath(sType, "ConvertUnit") },
                          { path: this.formatPath(sType, "CWM") },
                          { path: this.formatPath(sType, "ScreenType") },
                          { path: this.formatPath(sType, "Unit") },
                          { path: this.formatPath(sType, "BaseUnit") },
                          { path: this.formatPath(sType, "BatchFlag"), },
                        ],
                        formatter: this._setUnitConvert.bind(this),
                      }
                    }),

                    new sap.m.RadioButton({
                      text: { path: this.formatPath(sType, "ParallelUoM") },
                      visible: {
                        parts: [
                          { value: "ParallelUoM" },
                          { path: this.formatPath(sType, "ConvertUnit") },
                          { path: this.formatPath(sType, "CWM") },
                          { path: this.formatPath(sType, "ScreenType") },
                          { path: this.formatPath(sType, "Unit") },
                          { path: this.formatPath(sType, "BaseUnit") },
                          { path: this.formatPath(sType, "BatchFlag"), },
                        ],
                        formatter: this._setUnitConvert.bind(this),
                      }
                    })
                  ]

                })
              ],
            });
            break;
        }

        return result;
      },
    });

  }
);
