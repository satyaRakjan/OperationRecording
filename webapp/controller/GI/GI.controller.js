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
    "sap/ui/model/Sorter",
    "zppe0021/baseController/formatValue",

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
    Sorter,
    formatValue
  ) {
    "use strict";

    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);

    return BaseController.extend("zppe0021.controller.GI.GI", {
      formatter: formatValue,
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          GI: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          ToleranceList: [],
          Tolerance: "",
          messageNoti: [],
          BatchHelpList: [],
          FoundMatCode:"",
        });
        this.getView().setModel(oModel, "GI");
        this.oRouter
          .getRoute("RouteGI")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();

        this._ProductCodeDialog = Fragment.load({
          id: this.createId("ProductCode"),
          name: "zppe0021.view.fragment.filterProductCode",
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

        this._ToleranceDialog = Fragment.load({
          id: this.createId("Tolerance"),
          name: "zppe0021.view.fragment.Tolerance",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });


        this._EditBatch = Fragment.load({
          id: this.createId("EditBatch"),
          name: "zppe0021.view.fragment.EditBatch",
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

      },

      _onProductMatched: function (oEvent) {
        
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._POId = oEvent.getParameter("arguments").PO;
        this._currentPO;
        if( this._Combine !== " "){
          this._currentPO  = oEvent.getParameter("arguments").Combine;
          this._PassDB =oLocalStorage.get("ListCombineModel");
        }else{
          this._PassDB =oLocalStorage.get("ListPOModel");
          this._currentPO = oEvent.getParameter("arguments").PO;

        }
        console.log(this._currentPO)
        this._TempModel = oLocalStorage.get("TempModel").GI.filter(obj => obj.Order === this._currentPO);
        
        this._POModel = oLocalStorage.get("ListPOModel");
        // this._Combine = oLocalStorage.get("ListCombineModel");
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this._reFetchOrder();

  

        // oLocalStorage.put("OriginOrder", this._POModel);

        // if (this._POModel.CombinationOrder !== "") {
        //   this._PassDB =oLocalStorage.get("ListCombineModel");
        // } else {
        //   this._PassDB = this._POModel;
        // }


        
        // this._PassDB

       
      },
      _reFetchOrder: async function(){
        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ]
        if( this._Combine !== " "){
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
            
            var getData = data.Data.results;
            if(getData.length > 0){
              var curentOrderObject = getData.find(item => item.ProductionOrder ===  that._currentPO);
              var OriginObject = getData.find(item => item.ProductionOrder ===  that._POId);
              if(curentOrderObject){
                
                that._PassDB = curentOrderObject;
              }
              if(OriginObject){
                // 
                that._POModel.OrderStatus = OriginObject.OrderStatus
                // that._POModel = OriginObject
              }

            }
            that._onClearMsg();
            that._refreshView();

          }.bind(this)
        )
        .catch(function (oError) {
        
          that._onClearMsg();
          that._refreshView();
          
        });


      },
      _refreshView: async function () {
        this.getTable = this.getView().byId("tableGI");
        this.getTable.setBusy(true);
        var oModel = this.getView().getModel("GI");
        var oFilter = [new Filter("ProductionOrder", "EQ", this._currentPO)];

        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._Plant),
        ]);
        var getOdata = this.fetchOdata("ComponentListReserSet", oFilter);

        var ToleranceSet = this.fetchOdata("ToleranceSet", [
          new Filter("Division", "EQ", this._POModel.Division),
          /// new Filter("Plant", "EQ", this._Plant),
          new Filter("OrderType", "EQ", this._POModel.OrderType)
        ]);


        oModel.setProperty("/PO", this._currentPO);
        oModel.setProperty("/GI", this._POModel);
        oModel.setProperty("/FoundMatCode", "");
        oModel.setProperty("/ComponentTemp", this.removeDuplicateObjects(this._TempModel));
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        
        var that = this;
        if (that._POModel.OrderType === "BL01" && that._POModel.MRPController === "I03") {
          this.ChekSortString = true;
        } else {
          this.ChekSortString = false
        }

        var oDataPromises = [
          ToleranceSet,
          getOdata,
        ];

        getProductList
        .then(
          function (data) {
            
            var oDataCopie = [...data.Data.results];

            // var found = oDataCopie.filter(val => val.ProductCode === "000000004000000001");
            // 
            oModel.setProperty("/ProductCodeList", oDataCopie);
            var TableFilterProduct = Fragment.byId(
              this.createId("ProductCode"),
              "ProductCodeDialog"
            );

            var ProductCodeModel = new JSONModel({
              ProductCodeList: oDataCopie,

            });
          
            TableFilterProduct.setModel(ProductCodeModel);
          }.bind(this)
        )
        .catch(function (oError) {
          // MessageBox.error(oError);
          console.error(oError);
        });

        Promise.all(oDataPromises)
          .then(async function (results) {
            var ToleranceDB = results[0].Data.results;
           
            oModel.setProperty("/Tolerance", ToleranceDB);

            var oDataCopie = [...results[1].Data.results];
            console.log(oDataCopie)

            oLocalStorage.put("ComponentGI", oDataCopie);


            // TableSelect.setModel(SelectModel);

            var filteredArray = ComponentTemp.filter(obj1 => !oDataCopie.some(obj2 => obj1.Material === obj2.ProductCode && obj1.OrderItem === obj2.OrderItem));
           
            var setObjetArray = "";
            if (filteredArray.length > 0) {
              var setFormatCompont = that.formatComponent(filteredArray);
              var merageArr = oDataCopie.concat(setFormatCompont);
              setObjetArray = merageArr;
            } else {
              setObjetArray = oDataCopie;
            }
            var bom = setObjetArray.filter(val => parseFloat(val.RequirementQty) > 0);
            var notBom = setObjetArray.filter(val => parseFloat(val.RequirementQty) === 0);

            var sortbom = [...bom];
            // bom.sort((a, b) => {


            //   return b.SortString.localeCompare(a.SortString);;
            // });
            // 
            sortbom = sortbom.sort((a, b) => {
              if (a.OrderItem < b.OrderItem) {
                return -1;
              }
              if (a.OrderItem > b.OrderItem) {
                return 1;
              }
              return 0; // equal
            });

            notBom.forEach(obj2 => {
              const prefix = obj2.ProductCode.substring(0, 7);
              
              const found = sortbom.findIndex(obj1 => obj1.ProductCode.substring(0, 7) === prefix);
              if (found > -1) {
                sortbom.splice(found + 1, 0, obj2);
              } else {
                sortbom.push(obj2);
                // 
              }
            });
         
            sortbom = sortbom.sort((a, b) => {
              return b.SortString.localeCompare(a.SortString);;
            });

                  //   sortbom.push({
      //     "ProductionOrder": "110000002442",
      //     "OrderItem": "0010",
      //     "ProductCode": "RB01007-00000",
      //     "ProductName": "Test",
      //     "CWM": true,
      //     "Batch": "",
      //     "RequirementQty": "817.643",
      //     "WithdrawalQty": 242.10000000000002,
      //     "Unit": "KG",
      //     "BaseUnit": "L30",
      //     "RequirementDate": "2024-06-27",
      //     "Plant": "2001",
      //     "MRPController": "R01",
      //     "GI": false,
      //     "BatchFlag": true,
      //     "SortString": "SOAP",
      //     "RefOrderItem": "",
      //     "Status": "Approve",
      //     "ProdnSup": "",
      //     "MatGrp": "R001",
      //     "Over": "3.0",
      //     "Under": "-3.0",
      //     "titleActive": false,
      //     "vAlign": "Middle",
      //     "selected": false,
      //     "LastIndex": false,
      //     "secondary": false,
      //     "Bom": true
      // }) 


            var copieSort = [...sortbom];
            if (ToleranceDB.length > 0) {
              const sumWithdrawalQty = copieSort.reduce(async (accumulator, currentValue) => {
                const awaitaccumulator = await accumulator;
                var copieCurrent = { ...currentValue }
                const codePrefix = copieCurrent.ProductCode.substring(0, 7); // Get the first 7 characters
                var keyID = copieCurrent.MRPController + copieCurrent.SortString
                var foundTolerance = ToleranceDB.find(item => item.MRPController + item.SortString === keyID);
                if (foundTolerance) {
                  copieCurrent["Over"] = foundTolerance.Over;
                  copieCurrent["Under"] = foundTolerance.Under;
                } else {
                  copieCurrent["Over"] = 0.5;
                  copieCurrent["Under"] = -0.5;
                }
                copieCurrent["titleActive"] = false;
                copieCurrent["vAlign"] = "Middle";
                copieCurrent["selected"] = false;
                copieCurrent["LastIndex"] = false;
                //Bottom
                var checkBom = copieCurrent.RequirementQty > 0;

                if (checkBom === true) {
                  copieCurrent["secondary"] = false;
                  awaitaccumulator.push(copieCurrent)
                } else {
                  var existingItemIndex = awaitaccumulator.findIndex(item => item.ProductCode.startsWith(codePrefix));
                  if (existingItemIndex > -1) {
                    var getObecjt = awaitaccumulator[existingItemIndex];
                    if (getObecjt) {
                      if (getObecjt.Unit !== copieCurrent.Unit) {
                        var conVertUnit = await that.convertUom(
                          copieCurrent.ProductCode,
                          that._PassDB.Plant,
                          copieCurrent.Batch,
                          copieCurrent.Unit,
                          getObecjt.Unit,
                          parseFloat(copieCurrent.WithdrawalQty),
                          0,
                          0,
                        );
                        getObecjt.WithdrawalQty = parseFloat(getObecjt.WithdrawalQty) + parseFloat(conVertUnit);
                        copieCurrent.Unit = "";
                        copieCurrent.RequirementQty = "";
                        copieCurrent.WithdrawalQty = "";
                      } else {
                        getObecjt.WithdrawalQty = parseFloat(getObecjt.WithdrawalQty) + parseFloat(copieCurrent.WithdrawalQty);
                        copieCurrent.Unit = "";
                        copieCurrent.RequirementQty = "";
                        copieCurrent.WithdrawalQty = "";
                      }
                    }
                    copieCurrent["secondary"] = true;
                    // awaitaccumulator.push(copieCurrent)
                  } else {
                    copieCurrent["secondary"] = true;
                    awaitaccumulator.push(copieCurrent)
                  }
                }

                return awaitaccumulator;
              }, Promise.resolve([]));
              var ToleranceArray = await sumWithdrawalQty;
              console.log(ToleranceArray)
              oModel.setProperty("/ToleranceList", ToleranceArray);
            }else{
                  oModel.setProperty("/ToleranceList", []);
            }
            var copieSort = [...sortbom];
            copieSort = copieSort.filter(obj => 
                !obj.MRPController.startsWith("P") && !obj.MRPController.startsWith("S")
            );
            
            if (that._PassDB.MRPController === "I03" && that._PassDB.OrderType === "BL01") {
              var totalWithdrawalQty = copieSort.reduce((sum, val) => {
                var qty = parseFloat(val.WithdrawalQty);
                var valudNumber = typeof qty === 'number' && !Number.isNaN(qty)
                return valudNumber ? sum + qty : sum;
              }, 0);
              var totalRequirementQty = copieSort.reduce((sum, val) => {
                var qty = parseFloat(val.RequirementQty);
                var valudNumber = typeof qty === 'number' && !Number.isNaN(qty)
                return valudNumber ? sum + qty : sum;
              }, 0);
              
              var object = {
                BaseUnit: copieSort[0].BaseUnit,
                Unit: copieSort[0].Unit,
                ProductCode: "Sum",
                RequirementQty: totalRequirementQty.toFixed(3),
                WithdrawalQty: totalWithdrawalQty.toFixed(3),
                titleActive: true,
                vAlign: "Bottom",
                selected: true,
                secondary: false,
                LastIndex: true
              }
              sortbom.push(object);


            }

            oModel.setProperty("/ComponentList", sortbom);
            that.getTable.setBusy(false);
            that.refreshTable(oModel);
          })
          .catch(function (error) {
            // MessageBox.error(error);
            console.error(error);
          });

        // getOdata
        //   .then(
        //     async function (data) {
        //       var oDataCopie = [...data.Data.results];
        //     }.bind(this)
        //   )
        //   .catch(function (oError) {
        //     console.error(oError);
        //   });


        // ToleranceSet.then(
        //   function (data) {
        //     
        //     oModel.setProperty("/Tolerance", data.Data.results);
        //     if (data.Data.results.length > 0) {
        //       
        //       oModel.setProperty("/Tolerance", data.Data.results[0]);
        //     } else {
        //       var setObject = {
        //         Over: "0.5",
        //         Under: "0.5",
        //       };
        //       oModel.setProperty("/Tolerance", [setObject]);

        //     }
        //   }.bind(this)
        // )
        //   .catch(function (oError) {
        //     console.error(oError);
        //   });


      },
      removeDuplicateObjects: function (arr) {
        return arr.filter((obj, index, self) => {
          return index === self.findIndex((o) => o.Material === obj.Material );
        });
      },
      formatComponent: function (sArray) {
        var setFormat = [];
        sArray.forEach(function (sItem) {
          var year = sItem.DocDate.substr(0, 4);
          var month = sItem.DocDate.substr(4, 2);
          var day = sItem.DocDate.substr(6, 2);
          var setNewDate = new Date(year, month - 1, day);
          var formatDate = formatValue.DateFormat2(setNewDate);

         

          var setObj = {
            BaseUnit: sItem.BaseUnit,
            Batch: "",
            BatchFlag: true,
            CWM: sItem.CWM,
            GI: false,
            MRPController: sItem.MRPController,
            OrderItem: sItem.OrderItem,
            Plant: sItem.Plant,
            ProductCode: sItem.Material,
            ProductName: "",
            ProductionOrder: sItem.Order,
            RequirementDate: formatDate,
            RequirementQty: 0,
            SortString: sItem.SortString,
            Unit: sItem.Unit,
            WithdrawalQty: "",
            temp: true
          };
          setFormat.push(setObj);
        });
        return setFormat
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              var result = { Filter: oFilter, Data: oData };
              resolve(result);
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
        if (oType == "Cancel") {
          msg = "CancelGI";
        } else if (oType == "Delete") {
          msg = "ลบ";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData) => {
              oData.ItemSet.results.forEach((item) => {
                var message = {
                  title: "ProductCode: " + item.Material,
                  subtitle: "ItemNo: " + item.ItemNo,
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description:
                    "ProductCode: " +
                    item.Material +
                    " ItemNo: " +
                    item.ItemNo +
                    msg +
                    "สำเร็จ",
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
        
        if (parseFloat(sQty) > 0) {
          var encodedsQty = encodeURIComponent(sQty + "m");
          var TempDegree = encodeURIComponent(sTemp + "m");
          var Den = encodeURIComponent(0 + "m");

          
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
              false +
              ")";
            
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
        } else {
          return 0;
        }
      },
      createCancelGI: function (EntityName, oVal) {
        var that = this;

        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData) => {
              resolve(oData);
              
            },
            error: (oError) => {
              resolve(oError);
              console.error(oError);
            },
          });
        });
      },
      _onTolerance: function (oEvent) {
        var oModel = this.getView().getModel("GI");
        var Tolerance = oModel.getProperty("/Tolerance");
        var ToleranceList = oModel.getProperty("/ToleranceList");
        // var oView = this.getView();
        var that = this;
        this._ToleranceDialog.then(function (oDialog) {
          that._ToleranceTable = oDialog;
          var oDialogModel = new JSONModel({
            Tolerance: Tolerance,
            ToleranceList: ToleranceList,
          });
          oDialog.setModel(oDialogModel, "dialog");
          oDialog.open();
        });
      },
      _onCancelTolerance: function (event) {
        this._ToleranceTable.getModel("dialog").setProperty("/Tolerance", "");
        this._ToleranceTable.getModel("dialog").setProperty("/ToleranceList", "");
      },
      ColumnType: function (sLastIndex) {
        if (sLastIndex && sLastIndex === true) {
          return "Inactive";
        } else {
          return "Navigation";
        }
      },

      ReqTolerance: function (sUnit,sLastIndex) {
        if (sLastIndex && sLastIndex === true) {
          return "";
        } else {
          return sUnit;
        }
      },
      OverUnderTolerance: function (sUnder, sOver, sLastIndex) {
        if (sLastIndex === true) {
          return "";
        } else {
          return sUnder + " / " + sOver;
        }
      },
      statusTolerance: function (sUnder, sOver, sSecond, sReq, sWitdraw, sLastIndex) {
        var getText = this.TextTolerance(sUnder, sOver, sSecond, sReq, sWitdraw);
        if (sLastIndex === true) {
          return sap.ui.core.MessageType.None
        } else {
          if (getText === "Over") {
            return sap.ui.core.MessageType.Error
          } else if (getText === "Under") {
            return sap.ui.core.MessageType.Warning
          } else if (getText === "Done") {
            return sap.ui.core.MessageType.Success
          } else {
            return sap.ui.core.MessageType.None
          }
        }

      },
      TextTolerance: function (sUnder, sOver, sSecond, sReq, sWitdraw, sLastIndex) {
        if (sLastIndex === true) {
          return ""
        } else {
          var calDiff = this.middleCalDiff(sSecond, sReq, sWitdraw);
          if (typeof calDiff === "string") {
            return ""
          } else {
            if (calDiff > parseFloat(sOver)) {
              return "Over"
            } else if (calDiff < parseFloat(sUnder)) {
              return "Under"
            } else {
              return "Done"
            }
          }
        }


      },
      calulateDifff: function (sSecond, sReq, sWitdraw) {
        var result = this.middleCalDiff(sSecond, sReq, sWitdraw);
        if (typeof result === "string") {
        } else {
          result = formatValue.FormatCurrency(result);
        }
        return result;
      },
      middleCalDiff: function (sSecond, sReq, sWitdraw) {
        if (sSecond === true) {
          return 100;
        } else {

          var PercentDiff = ((parseFloat(sWitdraw) - parseFloat(sReq)) / parseFloat(sReq)) * 100;
          var resutl = Math.round(PercentDiff * 100) / 100;
          return resutl;
        }
      },
      _onSearchTolerance: function (oEvent) {
        var sValue = oEvent.getParameter("value");
        var MaterialFilter = [];
        var oFilter = [];
        oFilter.push(new Filter("ProductCode", FilterOperator.Contains, sValue))
        // oFilter.push(new Filter("Status", FilterOperator.Contains, sValue));
        MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter, true);

      },
      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("GI");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },
      refreshTable: function (oModel) {
        oModel.refresh(true);
        var tableGI = this.getView().byId("tableGI");
        var oBinding = tableGI.getBinding("items");
        // var oSorter = [new Sorter("OrderItem", false)];
        // var oSorter = [new Sorter("OrderItem", false)];
        // oBinding.sort(oSorter);
      },
      _handleAdd: function (oEvent) {
        var oModel = this.getView().getModel("GI");
        
        // oModel.setProperty("/ComponentList", sortbom);
        var getComponstList = oModel.getProperty('/ComponentList');
        var getProducList = oModel.getProperty('/ProductCodeList');
        var FoundMatCode = oModel.getProperty('/FoundMatCode');
      
        // var uniqueObjects = getComponstList.filter((obj, index, self) => {
        //   return index === self.findIndex(t => (
        //     t.SortString !== "" && t.SortString === obj.SortString
        //   ));
        // });

        var uniqueSortedResult = getComponstList.map(item => item.SortString).filter((value, index, self) => value !== "" && self.indexOf(value) === index).sort();
        var merageSortString = [''].concat(uniqueSortedResult);
        var resultArray = merageSortString.map(item => {
          return { SortString: item };
        });


        




        var SelectModel = new JSONModel({
          SortString: resultArray,

        });

        var oDialogModel = new JSONModel({
          Material: FoundMatCode,
          listItem: getProducList,

        });

        if (!this.oMPDialog) {
          this.oMPDialog = this.loadFragment({
            id: this.createId("addPoFragment"),
            name: "zppe0021.view.fragment.addComponent",
            controller: this,
          });
        }

        this.oMPDialog.then(
          function (oDialog) {
            this.oDialog = oDialog;
            oDialog.setModel(oDialogModel, "dialog");
            var TableSelect = Fragment.byId(this.createId("addPoFragment"), "SortSelect");
            TableSelect.setModel(SelectModel);
            this.oDialog.open();
            Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(false);
            TableSelect.setVisible(true);
            Fragment.byId(this.createId("addPoFragment"), "SortLabel").setVisible(true);

            Fragment.byId(this.createId("addPoFragment"), "ProductCodeIuput").setValueState("None");
            Fragment.byId(this.createId("addPoFragment"), "SortSelect").setValueState("None");




            // 

          }.bind(this)
        );
      },
      checkAllPlantPress : async function (oEvent) {
        var oModel = this.getView().getModel("GI");
        var oModelDialog = oEvent.getSource().getParent().getModel("dialog");
        var oContext = oModelDialog.getProperty("/Detail");
        var SPlitparts = oContext.ProductCode.split("-");
        var that = this;
        var checkAll = oEvent.getParameter("selected");
        var filterHelpBatch = [
          // new Filter("Plant", "EQ", oData.Plant),
          new Filter("ProductCode", "EQ", oContext.ProductCode),
          new Filter("URStock", "NE", "0.000"),
          new Filter("ProductCode", "StartsWith", SPlitparts[0]),
        ];
        if(checkAll === true){
    
        }else{
          filterHelpBatch.push(new Filter("Plant", "EQ", oContext.Plant))
        }
        try {
          console.log(filterHelpBatch)
          var getBatchHelpList = await this.fetchOdata("BatchHelpSet", filterHelpBatch);
          // You can now use getBatchHelpList here
          var setBatchList =[];
          if(getBatchHelpList.Data.results){
            setBatchList = getBatchHelpList.Data.results;
          }
          var TableFilterBatch = Fragment.byId(
            that.createId("filterBatch"),
            "BatchNoDialog"
          );
          oModel.setProperty("/BatchHelpList", [... setBatchList]);
          oModel.refresh(true);
          TableFilterBatch.setModel(oModel);

        
          

        } catch (error) {
          
          // Handle any errors that occurred during the fetch
          MessageBox.error('Error fetching batch help list:', error);
        }
      },
      onEditBatch: async function (oEvent) {
        var oButton = oEvent.getSource();
        var oModel = this.getView().getModel("GI");
        var oContext = oButton.getBindingContext("GI");
        var oData = oContext.getObject();
        var SPlitparts = oData.ProductCode.split("-");
        var that = this;

        var filterHelpBatch = [
          new Filter("Plant", "EQ", oData.Plant),
          new Filter("ProductCode", "EQ", oData.ProductCode),
          new Filter("URStock", "NE", "0.000"),
          new Filter("ProductCode", "StartsWith", SPlitparts[0]),
        ];

        try {
          var getBatchHelpList = await this.fetchOdata("BatchHelpSet", filterHelpBatch);
          // You can now use getBatchHelpList here
          var setBatchList =[];
          if(getBatchHelpList.Data.results){
            setBatchList = getBatchHelpList.Data.results;
          }
          var TableFilterBatch = Fragment.byId(
            that.createId("filterBatch"),
            "BatchNoDialog"
          );
          oModel.setProperty("/BatchHelpList", [... setBatchList]);
          TableFilterBatch.setModel(oModel);
          var oDialogModel = new JSONModel({
            Detail: oData,
            listBatch: setBatchList,
          });
        
          
          var oView = this.getView();
          this._EditBatch.then(async function (oDialog) {
            that._editDialgo = oDialog;
            oView.addDependent(oDialog);
            oDialog.setModel(oDialogModel, "dialog");
            Fragment.byId(that.createId("EditBatch"), "checkAllPlant").setSelected(false);
            Fragment.byId(that.createId("EditBatch"), "BatchIuput").setValue("");
            oDialog.open();
          });
        } catch (error) {
          
          // Handle any errors that occurred during the fetch
          MessageBox.error('Error fetching batch help list:', error);
        }


      },
      _onSaveEdit: function (sEvent) {
        var that = this;
        var getObject =this._editDialgo.getModel("dialog").getProperty("/Detail");
        // var getBatchList =this._editDialgo.getModel("dialog").getProperty("/listBatch");
        var oModel = this.getView().getModel("GI");
        var getBatchList = oModel.getProperty("/BatchHelpList");
        
        var BatchIuput = Fragment.byId(
          that.createId("EditBatch"),
          "BatchIuput"
        );
        // var totalQty = Fragment.byId(this.createId("editOrder"), "totalQty");
        
        var object = {
          Order: this._PassDB.ProductionOrder,
          OrderItem: getObject.OrderItem,
          OriginOrder: '',
          OrderQty: null,
          LongText: '',
          Sloc: '',
          Batch: BatchIuput.getValue()
        }
        
         var checkBatch =getBatchList.find(obj => obj.Batch ===  BatchIuput.getValue());
        if (checkBatch) {
          MessageBox.confirm("คุณแน่ใจที่จะแก้ไข  Batch No.", {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            emphasizedAction: MessageBox.Action.OK,
            onClose: function (sAction) {
              if (sAction === "OK") {
                that._oModel.create("/OrderDataUpdateSet", object, {
                  success: (oData, res) => {
                    if(res.statusText === "Created"){
                      MessageBox.success("อัพเดทสำเร็จ");
                    }else{
                      MessageBox.success(res.statusText);
                    }
                 
                    that._onCancelEdit();
                    that._refreshView();
                  },
                  error: (oError) => {
                    
                  },
                });
              } else {
              }
            }
          });
        } else {
          MessageBox.error("ไม่มี Batch No. นี้ในรายการ")

        }

     


        // var inPutDialog = Fragment.byId(
        //   this.createId("addPoFragment"),
        //   "ProductCodeIuput"
        // );
        // inPutDialog.setValue();
        // this._editDialgo.close();
      },
      onChangeBatch: async function (oEvent) {
        var getInputValue;
        var that = this;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }
        var BatchIuput = Fragment.byId(
          that.createId("EditBatch"),
          "BatchIuput"
        );
        // callFunction.getDataModel(this.oBatchDialog, setType, setPath);
        var oModel = this.getView().getModel("GI");
        var BatchList = oModel.getProperty("/BatchHelpList");
        console.log(BatchList)
        if (typeof getInputValue === 'undefined') {
        }else{
          var filteredBatchLists = BatchList.find(
            (product) => product.Batch === getInputValue
          );
          if (filteredBatchLists) {
            BatchIuput.setValue(filteredBatchLists.Batch)
          } else {
            BatchIuput.setValue(getInputValue.toUpperCase())
           
          }
        }
       

      },

      _onCancelEdit: function (sEvent) {
        // var inPutDialog = Fragment.byId(
        //   this.createId("addPoFragment"),
        //   "ProductCodeIuput"
        // );
        // inPutDialog.setValue();
        this._editDialgo.close();
      },
      formatCodeDes:function(sTemp,sCode,sDes){
        var oModel = this.getView().getModel("GI");
        var getMatList = oModel.getProperty("/ProductCodeList");
        if(sTemp === true){
          const getDes = getMatList.find(obj => obj.ProductCode === sCode);
          if(getDes){
            return getDes.ProductDesc
          }


        }else{
          return sDes
        }
      },

      _handleEdit: function (oEvent) {
        var GIPage = this.getView().byId("GI"),
          footerState = GIPage.getShowFooter() ? false : true;
        GIPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },

      onSelectionChange: function (oEvent) {
        // var aSelectedItems = oEvent.getParameter("listItems");
        // var bSelectionAllowed = true;
        // aSelectedItems.forEach(function (oItem) {
        //   var oContext = oItem.getBindingContext("GI");
        //   var sRequirementQty = oContext.getProperty("RequirementQty");
        //   if (parseFloat(sRequirementQty) > 0) {
        //     bSelectionAllowed = false;
        //     return;
        //   }
        // });
        // if (!bSelectionAllowed) {
        //   oEvent.getSource().removeSelections(true); // Remove the selections from the table
        //   MessageBox.error("Cannot select rows with non-empty RequirementQty.");
        // }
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
        }else if(oDailogName == "Batch"){
          var oFilter = [new Filter("URStock", FilterOperator.NE, "0.000")];
          this._BatchNoDialog.then(function (oDialog) {
            oDialog.getBinding("items").filter(oFilter);
            oDialog.open(sInputValue);
          });
        }
      },

      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var sclear = oEvent.getParameter("clearButtonPressed");

        
        var MaterialFilter = [];
        var oFilter = [];
        if (oDailogName == "Code") {
          oFilter.push(
            new Filter("ProductCode", FilterOperator.Contains, sValue),
          );
          oFilter.push(
            new Filter("ProductDesc", FilterOperator.Contains, sValue)
          );
          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Stroage") {
        }else if(oDailogName == "Batch"){
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue))
          oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
          oFilter.push(new Filter("Description", FilterOperator.Contains, sValue));
          MaterialFilter.push(new Filter("URStock", FilterOperator.NE, "0.000"))
        }
        MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(MaterialFilter, true);
        // var oBinding = oEvent.getParameter("itemsBinding");
        // oBinding.filter(oFilter);
      },

      _onFilterConfirm: function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }

        if (typeof oSelectedItem !== "undefined") {
        
          if (oDailogName == "Code") {
          var oModel =  this.oDialog.getModel("dialog");
          var oModelGI = this.getView().getModel("GI");
          // var aItems =  oModel.getProperty("/Material");
            Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(
              true
            );
            
            oModelGI.setProperty("/FoundMatCode", oSelectedItem[0].getObject());
            oModel.setProperty("/Material",oSelectedItem[0].getObject());
            oModelGI.refresh(true);
            oModel.refresh(true);
            // this._getPoCodeObject = oSelectedItem[0];
          }else if(oDailogName == "Batch"){
            var that = this;
            var BatchIuput = Fragment.byId(
              that.createId("EditBatch"),
              "BatchIuput"
            );
            BatchIuput.setValue(oSelectedItem[0].getProperty("Batch"))

          }
        }
      },
      _onInputChange: function (oEvent) {
        var oInput = oEvent.getSource();
        var sValue = oInput.getValue(); // Remove leading zeros for comparison
        var oModel =  this.oDialog.getModel("dialog");
        var oModelGI = this.getView().getModel("GI");
        var aItems =  oModel.getProperty("/listItem");
        var bFound = aItems.find(function (oItem) {
          var sItemProductCode = oItem.ProductCode;
          return sItemProductCode === oInput.getLastValue();
        });
        // var ProductDes = this._getFragMentbyID("ProductDes");

        
        if (!bFound) {
          oInput.setValueState("Error");
          oInput.setValueStateText("ไม่มี Product Code นี้");
          oModelGI.setProperty("/FoundMatCode","");
          oModel.setProperty("/Material","");
          oModelGI.refresh(true);
          oModel.refresh(true);
          // ProductDes.setValue("");
          Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(false);
        } else {
          
          oModelGI.setProperty("/FoundMatCode",bFound);
          oModel.setProperty("/Material",bFound);
          oModelGI.refresh(true);
          oModel.refresh(true);
          // ProductDes.setValue(bFound.ProductDesc);
          Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(true);
          oInput.setValueState("None"); // Reset the value state if the value is found
        }
      },
      _onInputSelectItem: function (oEvent) {
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }
        console.log(getInputValue)
        var oFilter = new Filter("ProductCode", FilterOperator.Contains, getInputValue);
        var oBinding = oEvent.getSource().getBinding("suggestionItems");
        oBinding.filter([oFilter]);
      
      },
      _onFilterCancel: function (oEvent, oDailogName) {
        // var getSlectedItem = oEvent.getSource()._table.getSelectedItem();
        // if (oDailogName == "Code") {
        //   if (getSlectedItem == null) {
        //     var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        //     ProductCodeIuput.setValue("");
        //   }
        // }
      },
      _getFragMentbyID: function (sID) {
        var result = Fragment.byId(this.createId("addPoFragment"), sID);
        return result;
      },
      _onSaveButtonPress: function (event) {
        var oModel = this.getView().getModel("GI");
        var getListComponent = oModel.getProperty("/ComponentList");
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        var sortInput = this._getFragMentbyID("SortSelect");
        var getObject = oModel.getProperty("/FoundMatCode");
        var getFragment =  Fragment.byId(this.createId("addPoFragment"), "SortSelect").getModel().getProperty("/SortString");
        const allAreEmptyOrUndefined = getFragment.every(item => item.SortString === "" || item.SortString === undefined);
        // var SelectModel = new JSONModel({
        //   SortString: resultArray,

        // });
        
        var checkValidate = true;
        if(this._POModel.OrderType === "BL01" && this._POModel.MRPController === "I03" ){
          if(sortInput.getSelectedKey() === '' || sortInput.getSelectedKey().length === 0){
            sortInput.setValueState("Error");
            if(allAreEmptyOrUndefined === true){
              checkValidate = true;
            }else{
              checkValidate = false;
            }
          }else{
            checkValidate = true;
          }
        }else{
          sortInput.setValueState("None");
        }
        
        // var ReqDate = this._getFragMentbyID("ReqDate");
        if(checkValidate === true){
          if (ProductCodeIuput.getValue() == "") {
            ProductCodeIuput.setValueState("Error");
          } else {
  
         
  
            ProductCodeIuput.setValueState("None");
            // 
            var that = this;
           if(typeof getObject === 'object'){
            var checkFound = getListComponent.find(item => item.ProductCode ===  getObject.ProductCode);
            if(checkFound){
              MessageBox.warning("คุณยืนยันจะเพิ่ม Product Code ที่มีอยู่แล้วใช่หรือไม่", {
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.OK,
                onClose: function (sAction) {
                  if (sAction === "OK") {
                    that._onNavMatCodeBom(ProductCodeIuput,getObject);
                  }else{
                    ProductCodeIuput.setValue("");
                    that.oDialog.close();
                  }
                },
              });
            }else{
              that._onNavMatCodeBom(ProductCodeIuput,getObject);
            }
           }else{
            MessageBox.error("ไม่มี Product Code นี้")
           }
    
  
     
          }
        }
 
      },
      _onNavMatCodeBom: function(sProductCodeIuput,sObj){

        var TableSelect = Fragment.byId(
          this.createId("addPoFragment"),
          "SortSelect"
        );

        var getSort = TableSelect.getSelectedKey();
        console.log(sObj)
        var newComponent = {
          OrderItem: "0000",
          ProductionOrder: this._currentPO,
          ProductCode:sObj.ProductCode,
          ProductName: sObj.ProductDesc,
          CWM: sObj.CWM,
          RequirementQty: "0.000",
          WithdrawalQty: "0.000",
          BaseUnit: sObj.Unit,
          Unit: sObj.Unit,
          RequirementDate: this._PassDB.ScheduledDate,
          Plant: sObj.Plant,
          MRPController: sObj.MRPController,
          SortString: getSort,
          ProdnSup: sObj.ProdnSup ,
          MatGrp: sObj.MatGrp ,
          GI: false,
          BatchFlag:sObj.BatchFlag,
          temp: true,
        };
        
        sProductCodeIuput.setValue("");
        this.oDialog.close();
        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ObjModel", newComponent);



        this.oRouter.navTo("RouteGIBatch", {
          Plant: this._Plant,
          PO: this._POId,
          Combine:this._Combine,
          PC: sObj.ProductCode ,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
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
      _handleUpdateOdata: async function (oType) {
        var oTable = this.getView().byId("tableGI");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("GI");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var filterList = [];
        var qtyList = [];
        var cancelArr = [];
        var msgText, sendObj;
        aSelectedItems.forEach(async function (oItem) {
          var oCell = oItem.getBindingContext("GI");
          var obj = oCell.getObject();
          var haveReqQty = parseFloat(obj.RequirementQty) > 0 ? true : false;
          var oFilter = [
            new Filter("Order", "EQ", obj.ProductionOrder),
            new Filter("TransType", "EQ", "01"),
            new Filter("Material", "EQ", obj.ProductCode),
          ];
          if (oType == "Cancel") {
            sendObj = {
              Plant: obj.Plant,
              ProductionOrder: obj.ProductionOrder,
              TransactionType: "01",
              Material: obj.ProductCode,
              Cancelled: true,
              ClrCancelled:false,
              
            };
            cancelArr.push(sendObj);

            // var result = await that.createCancelGI(
            //   "CancelDocumentSet",
            //   sendObj
            // );
            // 
            // result.forEach((sVal, index) => {
            //   
            // });
            // msgText = "CancelGI";
            // if (obj.GI == true) {
            //   qtyList.push(haveReqQty);
            //   filterList.push(oFilter);
            // } else {
            // }
          } else if (oType == "Delete") {
            // msgText = "ลบ";
            // if (obj.GI == false) {
            //   qtyList.push(haveReqQty);
            //   filterList.push(oFilter);
            // } else {
            //   oMessage = {
            //     title: "รายการ " + obj.ProductCode,
            //     subtitle: "รายการนี้มีการนำไปออกเอกสารแล้ว ",
            //     type: MessageType.Error,
            //     message: "ลบไม่สำเร็จ",
            //     description:
            //       "รายการนี้มีการนำไปออกเอกสารแล้ว ไม่สามารถลบโปรดทำการกด Cancel GI ก่อนทำการลบ",
            //   };
            //   getNotis.push(oMessage);
            //   that._handleRefresh(oModel);
            // }
          }
        });
        if (cancelArr.length > 0) {
          that._oModel.create(
            "/CancelDocumentSet",
            {
              ItemSet: cancelArr,
            },
            {
              success: function (data) {
                
                Object.entries(data.ItemSet.results).forEach(([key, val]) => {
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
                });
                if (data.ItemSet.results.length == getNotis.length) {
                  that._handleRefresh(oModel);
                }
              },
              error: function (error) {
                console.error(error);
              },
            }
          );
        }
        if (filterList.length > 0) {
          var upDateList = [];
          const readPromises = filterList.map(async function (oFilter) {
            var result = await that.fetchOdata("ZPPE002LogSet", oFilter);
            return result;
          });
          Promise.all(readPromises)
            .then(async function (results) {
              results.forEach((oResult, index) => {
                if (oResult.Data.results.length > 0) {
                  if (oType == "Delete") {
                    const filteredResultsDel = oResult.Data.results.filter(
                      (item) =>
                        item.BOM === qtyList[index] && item.DeleteFlag !== true
                    );
                    filteredResultsDel.forEach((oVal, index2) => {
                      var copieObject = { ...oVal };
                      delete copieObject.ItemSet;
                      delete copieObject.__metadata;
                      if (copieObject.GI === false) {
                        copieObject["DeleteFlag"] = true;
                        if (copieObject["DeleteFlag"] === true) {
                          upDateList.push(copieObject);
                        }
                      }
                    });
                  }
                } else {
                  oMessage = {
                    title: "รายการ " + oResult.Filter[2].oValue1,
                    subtitle: "ไม่มีรายการ Batch ให้" + msgText,
                    type: MessageType.Error,
                    message: msgText + "ไม่สำเร็จ",
                    description: "ไม่มีรายการ Batch ให้" + msgText,
                  };

                  getNotis.push(oMessage);
                  that._handleRefresh(oModel);
                }
              });
              if (upDateList.length > 0) {
                var updateFetch = await that.createOdata(
                  "ZPPE002LogSet",
                  {
                    ItemSet: upDateList,
                  },
                  oType
                );
                updateFetch.forEach((msg, index3) => {
                  getNotis.push(msg);
                  if (updateFetch.length == index3 + 1) {
                    that._handleRefresh(oModel);
                  }
                });
              } else {
              }
            })
            .catch((error) => {
              console.error("Error during read operations:", error);
            });
        }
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
        var GIPage = this.getView().byId("GI"),
          footerState = GIPage.getShowFooter() ? false : true;
        GIPage.setShowFooter(footerState);
      },
      highlightFormatter: function (sGI, sTemp) {
        if (sTemp === true) {
          return sap.ui.core.MessageType.Information;
        } else {
          
          if (sGI === "New") {
            return sap.ui.core.MessageType.None;
          } else if(sGI === "Pending") {
            return sap.ui.core.MessageType.Warning;
          }else if(sGI === "Approve"){
            return sap.ui.core.MessageType.Success;
          }else if (sGI === "Approved") {
            return sap.ui.core.MessageType.Success;
          }else if(sGI === "Reject"){
            return sap.ui.core.MessageType.Error;
          }else if (sGI === "Cancel") {
            return sap.ui.core.MessageType.Error;
          }else if (sGI === "Pending Cancel") {
            return sap.ui.core.MessageType.Warning;
          }
        }

      },
      statusFormatter: function (sGI, sTemp) {
        if (sTemp === true) {
          return "New"
        } else {
          return sGI;
          // if (sGI == true) {
          //   return "Approved";
          // } else {
          //   return "";
          // }
        }


      },

      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("GI");
        var ProductCode = oCell.getProperty("ProductCode");
        var MrpControl = oCell.getProperty("MRPController");
        var setPO;
        if (MrpControl.startsWith("I")) {
          setPO = this._currentPO;
          
        } else {
          setPO = this._POModel.ProductionOrder;

        }

        oLocalStorage.put("ObjModel", oCell.getObject());

        this.oRouter.navTo("RouteGIBatch", {
          Plant: this._Plant,
          PO: this._POId,
          Combine:this._Combine,
          PC: ProductCode,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
        });
      },
    });
  }
);
