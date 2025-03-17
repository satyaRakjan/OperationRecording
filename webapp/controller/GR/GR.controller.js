sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/ui/core/message/Message",
    "sap/ui/core/library",
    "sap/m/MessageBox",
    "zppe0021/baseController/formatValue",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Fragment,
    Message,
    library,
    MessageBox,
    customFormat
  ) {
    "use strict";

    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
    return BaseController.extend("zppe0021.controller.GR.GR", {
      formatter: customFormat,
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();

        var oModel = new JSONModel({
          PO: "",
          GR: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          ToleranceList: [],
          Tolerance: "",
          messageNoti: [],
          FoundMatCode:"",
        });
        this.getView().setModel(oModel, "GR");

        this.oRouter
          .getRoute("RouteGR")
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
      },
      _onProductMatched: function (oEvent) {
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = oLocalStorage.get("ListPOModel");
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._TempModel = oLocalStorage.get("TempModel").GR.filter(obj => obj.Order === this._POId);

        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ]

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
              var OriginObject = getData.find(item => item.ProductionOrder ===  that._POId);
       
              if(OriginObject){
            
                that._PassDB.OrderStatus = OriginObject.OrderStatus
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
      
        this.getTable = this.getView().byId("tableGR");
        var oModel = this.getView().getModel("GR");
        oModel.setProperty("/PO", this._POId);
        oModel.setProperty("/GR", this._PassDB);
        oModel.setProperty("/FoundMatCode", "");
        oModel.setProperty("/ComponentTemp", this.removeDuplicateObjects(this._TempModel));
        var ComponentTemp = oModel.getProperty("/ComponentTemp");

        this.getTable.setBusy(true);
        var oFilter = [
          new Filter("ProductionOrder", "EQ", this._POId),
          new Filter("TransType", "EQ", "02"),
        ];

        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._Plant),
        ]);
        var getOdata = this.fetchOdata("ComponentListGRSet", oFilter);
        // var ToleranceSet = this.fetchOdata("ToleranceSet", [
        //   new Filter("Division", "EQ", this._PassDB.Division),
        //   new Filter("OrderType", "EQ", this._PassDB.OrderType)
        // ]);
   

        getProductList
        .then(
          function (data) {
            var oDataCopie = [...data.Data.results];
            oModel.setProperty("/ProductCodeList", oDataCopie);
            var TableFilterProduct = Fragment.byId(
              this.createId("ProductCode"),
              "ProductCodeDialog"
            );

            var ProductCodeModel = new JSONModel({
              ProductCodeList: oDataCopie,

            });

            TableFilterProduct.setModel(ProductCodeModel);

            // TableFilterProduct.setModel(oModel);
          }.bind(this)
        )
        .catch(function (oError) {
          MessageBox.error(oError);
          console.error(oError);
        });

        getOdata
          .then(
            async function (data) {
              var oDataCopie = [...data.Data.results];
              console.log(oDataCopie)

              // console.log(oDataCopie)
              var filteredArray = ComponentTemp.filter(obj1 => !oDataCopie.some(obj2 => obj1.Material === obj2.ProductCode  && obj1.OrderItem === obj2.OrderItem));
              var setObjetArray = "";
              console.log(filteredArray)
              if (filteredArray.length > 0) {
                var setFormatCompont = this.formatComponent(filteredArray);
                var merageArr = oDataCopie.concat(setFormatCompont);
                setObjetArray = merageArr;
                // oModel.setProperty("/ComponentList", merageArr);
              } else {
                setObjetArray = oDataCopie;
                // oModel.setProperty("/ComponentList", oDataCopie);
              }
              var bom = setObjetArray.filter(val => parseFloat(val.RequirementQty) > 0);
              var notBom = setObjetArray.filter(val => parseFloat(val.RequirementQty) === 0);
              var sortbom = [...bom];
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

              // sortbom = sortbom.sort((a, b) => {
              //   return b.SortString.localeCompare(a.SortString);;
              // });
              var copieSort = [...sortbom];
  

              // var sortbom = bom.sort((a, b) => parseInt(a.OrderItem) - parseInt(b.OrderItem));
              // notBom.forEach(obj2 => {
              //   const prefix = obj2.ProductCode.substring(0, 7);
              
              //   const found = sortbom.findIndex(obj1 => obj1.ProductCode.substring(0, 7) === prefix);
              //   if (found > -1) {
              //     sortbom.splice(found + 1, 0, obj2);
              //   }
              // });
           
              // var copieSort = bom.concat(notBom);

              // console.log(copieSort)
              oModel.setProperty("/ComponentList", copieSort);
              oModel.refresh(true)
              this.getTable.setBusy(false);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
          });

        // ToleranceSet.then(
        //   function (data) {
        //     if (data.Data.results.length > 0) {
        //       oModel.setProperty("/Tolerance", data.Data.results[0]);
        //     } else {
        //       var setObject = {
        //         Over: "0.5",
        //         Under: "0.5",
        //       };
        //       oModel.setProperty("/Tolerance", setObject);

        //     }
        //   }.bind(this)
        // )
        //   .catch(function (oError) {
        //     console.error(oError);
        //   });


      },
      removeDuplicateObjects: function (arr) {
        return arr.filter((obj, index, self) => {
          return index === self.findIndex((o) => o.Material === obj.Material);
        });
      },
      formatComponent: function (sArray) {
        var setFormat = [];
        sArray.forEach(function (sItem) {
          var year = sItem.DocDate.substr(0, 4);
          var month = sItem.DocDate.substr(4, 2);
          var day = sItem.DocDate.substr(6, 2);
          var setNewDate = new Date(year, month - 1, day);
          var formatDate = customFormat.DateFormat2(setNewDate);
        //   {
        //     "ProductionOrder": "120000002332",
        //     "TransType": "",
        //     "OrderItem": "0001",
        //     "ProductCode": "FE00364-L0116",
        //     "ProductName": "T.GEN DGO LT 75W-85 (12/1 LT)TH(Not Use)",
        //     "RequirementQty": "10",
        //     "WithdrawalQty": "10",
        //     "Unit": "CAR",
        //     "BaseUnit": "CAR",
        //     "RequirementDate": "2024-07-01",
        //     "Plant": "2003",
        //     "MRPController": "F40",
        //     "GR": false,
        //     "BatchFlag": true,
        //     "MatGrp": "F009",
        //     "CWM": false,
        //     "Status": "Pending",
        //     "ProdnSup": "PF"
        // }
          console.log(sItem)
          var setObj = {
            // BatchFlag: true,
            // CWM: sItem.CWM,
            // GR: false,
            // MRPController: sItem.MRPController,
            // Plant: sItem.Plant,
            // ProductCode: sItem.Material,
            // ProductName: "",
            // ProductionOrder: sItem.Order,
            // RequirementDate: formatDate,
            // RequirementQty: 0,
            // SortString: "",
            // Unit: sItem.Unit,
            // WithdrawalQty: "",
            // temp: true,

            OrderItem: "0000",
            ProductionOrder: sItem.Order,
            ProductCode: sItem.Material,
            ProductName: "",
            CWM: sItem.CWM,
            RequirementQty: "0.000",
            WithdrawalQty: "0.000",
            BaseUnit: sItem.Unit,
            Unit: sItem.Unit,
            RequirementDate: formatDate,
            Plant: sItem.Plant,
            MRPController: sItem.MRPController,
            ProdnSup: sItem.ProdnSup,
            MatGrp:sItem.MatGrp,
            GI: false,
            BatchFlag: sItem.BatchFlag,
            temp: true,

          };
          setFormat.push(setObj);
        });
        return setFormat
      },
      formatCodeDes:function(sTemp,sCode,sDes){
        var oModel = this.getView().getModel("GR");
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
          msg = "CancelGR";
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
      _handleAdd: function (oEvent) {
        var oModel = this.getView().getModel("GR");
        var getProducList = oModel.getProperty('/ProductCodeList');
        var FoundMatCode = oModel.getProperty('/FoundMatCode');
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
            this.oDialog.open();
            Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(false);
            Fragment.byId(this.createId("addPoFragment"), "ProductCodeIuput").setValueState("None");
          }.bind(this)
        );
      },
      _onInputSelectItem: function (oEvent) {
        var getInputValue;
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
        }

        var oFilter = new Filter("ProductCode", FilterOperator.Contains, getInputValue);
        var oBinding = oEvent.getSource().getBinding("suggestionItems");
        oBinding.filter([oFilter]);
      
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
          var Den = encodeURIComponent(sDen + "m");

       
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
                console.error(oError);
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
      _onTolerance: function (oEvent) {
        var oModel = this.getView().getModel("GR");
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
          // oView.addDependent(oDialog);
          oDialog.open();
        });
      },
      _onCancelTolerance: function (event) {
        this._ToleranceTable.getModel("dialog").setProperty("/Tolerance", "");
        this._ToleranceTable.getModel("dialog").setProperty("/ToleranceList", "");
        // this._ToleranceTable.close();
      },
      statusTolerance: function (sUnder, sOver, sSecond, sReq, sWitdraw) {
        var getText = this.TextTolerance(sUnder, sOver, sSecond, sReq, sWitdraw);
     

        if (getText === "Over") {
          return sap.ui.core.MessageType.Error
        } else if (getText === "Under") {
          return sap.ui.core.MessageType.Warning
        } else if (getText === "Done") {
          return sap.ui.core.MessageType.Success
        } else {
          return sap.ui.core.MessageType.None

        }
      },
      TextTolerance: function (sUnder, sOver, sSecond, sReq, sWitdraw) {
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

      },
      calulateDifff: function (sSecond, sReq, sWitdraw) {
        var result = this.middleCalDiff(sSecond, sReq, sWitdraw);
        if (typeof result === "string") {
        } else {
          result = customFormat.FormatCurrency(result);
        }
        return result;
      },
      middleCalDiff: function (sSecond, sReq, sWitdraw) {
        if (sSecond === true) {
          return ""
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
        var oModel = this.getView().getModel("GR");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },
      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setTitle("Components(" + count + ")");
      },
      _handleEdit: function (oEvent) {
        var GRPage = this.getView().byId("GR"),
          footerState = GRPage.getShowFooter() ? false : true;
        GRPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },

      _onHelpRequest: function (oEvent, oDailogName) {
        var sInputValue = oEvent.getSource().getValue();
        if (oDailogName == "Code") {
          this._ProductCodeDialog.then(function (oDialog) {
            oDialog.open(sInputValue);
          });
        }
      },
 
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var sclear = oEvent.getParameter("clearButtonPressed");

     
        var oFilter = [];
        if (oDailogName == "Code") {
          oFilter.push(
            new Filter("ProductCode", FilterOperator.Contains, sValue),
            new Filter("ProductDesc", FilterOperator.Contains, sValue)
          );
          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Stroage") {
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },

      _onFilterConfirm: function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }

        if (typeof oSelectedItem !== "undefined") {
          Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(
            true
          );
          if (oDailogName == "Code") {
            var oModel =  this.oDialog.getModel("dialog");
            var oModelGR = this.getView().getModel("GR");
            oModelGR.setProperty("/FoundMatCode", oSelectedItem[0].getObject());
            oModel.setProperty("/Material",oSelectedItem[0].getObject());
            oModelGR.refresh(true);
            oModel.refresh(true);
          
          }
        }
      },
      _onFilterCancel: function (oEvent, oDailogName) {
        var getSlectedItem = oEvent.getSource()._table.getSelectedItem();
      },
      _getFragMentbyID: function (sID) {
        var result = Fragment.byId(this.createId("addPoFragment"), sID);
        return result;
      },
      _onInputChange: function (oEvent) {
        var oInput = oEvent.getSource();
        var sValue = oInput.getValue(); // Remove leading zeros for comparison
        console.log(oInput)
        var oModel =  this.oDialog.getModel("dialog");
        var oModelGR = this.getView().getModel("GR");
        var aItems =  oModel.getProperty("/listItem");
        var bFound = aItems.find(function (oItem) {
          var sItemProductCode = oItem.ProductCode;
          return sItemProductCode === oInput.getLastValue();
        });
        // var ProductDes = this._getFragMentbyID("ProductDes");
        console.log(bFound)
        
        if (!bFound) {
          oInput.setValueState("Error");
          oInput.setValueStateText("ไม่มี Product Code นี้");
          oModelGR.setProperty("/FoundMatCode","");
          oModel.setProperty("/Material","");
          oModelGR.refresh(true);
          oModel.refresh(true);
          // ProductDes.setValue("");
          Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(false);
        } else {
          
          oModelGR.setProperty("/FoundMatCode",bFound);
          oModel.setProperty("/Material",bFound);
          oModelGR.refresh(true);
          oModel.refresh(true);
          // ProductDes.setValue(bFound.ProductDesc);
          Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(true);
          oInput.setValueState("None"); // Reset the value state if the value is found
        }
      },
      _onSaveButtonPress: function (event) {
        var oModel = this.getView().getModel("GR");
        var componentList = oModel.getProperty("/ComponentList");
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        var ReqDate = this._getFragMentbyID("ReqDate");
        var getObject = oModel.getProperty("/FoundMatCode");
        var filterProductCode = componentList.find((POCode) => POCode.ProductCode === getObject.ProductCode);
        if (ProductCodeIuput.getValue() == "") {
          ProductCodeIuput.setValueState("Error");
        } else {
          ProductCodeIuput.setValueState("None");
          if(typeof getObject === 'object'){

            if (filterProductCode) {
              MessageBox.warning("Material Code ซ้ำ")
            }else{
              var newComponent = {
                OrderItem: "0000",
                ProductionOrder: this._POId,
                ProductCode:getObject.ProductCode,
                ProductName: getObject.ProductDesc,
                CWM: getObject.CWM,
                RequirementQty: "0.000",
                WithdrawalQty: "0.000",
                BaseUnit: getObject.Unit,
                Unit: getObject.Unit,
                RequirementDate: this._PassDB.ScheduledDate,
                Plant: getObject.Plant,
                MRPController: getObject.MRPController,
                ProdnSup: getObject.ProdnSup,
                MatGrp:getObject.MatGrp,
                GI: false,
                BatchFlag: getObject.BatchFlag,
                temp: true,
              };
              ProductCodeIuput.setValue("");
              this.oDialog.close();
    
              oLocalStorage.put("ObjModel", newComponent);
        
                this.oRouter.navTo("RouteGRBatch", {
                  Plant: this._Plant,
                  PO: this._POId,
                  Combine:this._Combine,
                  PC:getObject.ProductCode,
                  WorkCenter: this._WorkCenter,
                  Date: this._SchedDate,
                });
            }
      
            
  
          }else{
            MessageBox.error("ไม่มี Product Code นี้")
           }
      
        }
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
        var oTable = this.getView().byId("tableGR");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("GR");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var filterList = [];
        var qtyList = [];
        var cancelArr = [];
        var msgText, sendObj;
        aSelectedItems.forEach(async function (oItem) {
          var oCell = oItem.getBindingContext("GR");
          var obj = oCell.getObject();
          var haveReqQty = parseFloat(obj.RequirementQty) > 0 ? true : false;
          var oFilter = [
            new Filter("Order", "EQ", obj.ProductionOrder),
            new Filter("TransType", "EQ", "02"),
            new Filter("Material", "EQ", obj.ProductCode),
          ];
          if (oType == "Cancel") {
            msgText = "CancelGI";
            sendObj = {
              Plant: obj.Plant,
              ProductionOrder: obj.ProductionOrder,
              TransactionType: "02",
              Material: obj.ProductCode,
              Cancelled: true,
              ClrCancelled:false,
            };
            cancelArr.push(sendObj);
          } else if (oType == "Delete") {
            // if (obj.GR == false) {
            //   qtyList.push(haveReqQty);
            //   filterList.push(oFilter);
            // } else {
            //   oMessage = {
            //     title: "รายการ " + obj.ProductCode,
            //     subtitle: "รายการนี้มีการนำไปออกเอกสารแล้ว ",
            //     type: MessageType.Error,
            //     message: "ลบไม่สำเร็จ",
            //     description:
            //       "รายการนี้มีการนำไปออกเอกสารแล้ว ไม่สามารถลบโปรดทำการกด Cancel GR ก่อนทำการลบ",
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
           
              // 
              results.forEach((oResult, index) => {
                if (oResult.Data.results.length > 0) {
                  if (oType == "Cancel") {
                    // const filteredResultsCancel = oResult.Data.results.filter(
                    //   (item) => item.BOM === qtyList[index] && item.GI == true
                    // );
                    // filteredResultsCancel.forEach((oVal, index2) => {
                    //   var copieObject = { ...oVal };
                    //   delete copieObject.ItemSet;
                    //   delete copieObject.__metadata;
                    //   copieObject["GI"] = true;
                    //   if (copieObject["GI"] === true) {
                    //     upDateList.push(copieObject);
                    //   }
                    // });
                  } else if (oType == "Delete") {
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
        var GRPage = this.getView().byId("GR"),
          footerState = GRPage.getShowFooter() ? false : true;
        GRPage.setShowFooter(footerState);
      },
      highlightFormatter: function (sGI, sTemp) {
        if (sTemp === true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI == "New") {
            return sap.ui.core.MessageType.None;
          } else if(sGI === "Pending") {
            return sap.ui.core.MessageType.Warning;
          }else if(sGI === "Approve" ){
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
        var oCell = oEvent.getSource().getBindingContext("GR");
        var ProductCode = oCell.getProperty("ProductCode");

        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ObjModel", oCell.getObject());

        this.oRouter.navTo("RouteGRBatch", {
          Plant: this._Plant,
          PO: this._POId,
          Combine:this._Combine,
          PC: ProductCode,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
          // StroLo: StorageLocation,
        });
      },
    });
  }
);
