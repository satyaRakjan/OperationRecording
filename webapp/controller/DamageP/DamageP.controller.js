sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/format/DateFormat",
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
    DateFormat,
    Message,
    library,
    Sorter,
    customFormat
  ) {
    "use strict";
    var oDateFormat = DateFormat.getInstance({
      pattern: "yyyy-MM-dd",
      style: "medium",
      // calendarType: "Buddhist",
    });

    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
    return BaseController.extend("zppe0021.controller.DamageP.DamageP", {
      formatter: customFormat,
      onInit() {
        // this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this.getView().setModel(this._oModel);\
        console.log(this)

        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          Density: "",
          Manufacture: "",
          Expiration: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          messageNoti: [],
          FoundMatCode:"",
        });

        this.getView().setModel(oModel, "DamageP");
        this.oRouter
          .getRoute("RouteDamageP")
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
      },
      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = oLocalStorage.get("ListPOModel");
        this._TempModel = oLocalStorage.get("TempModel").Damage.filter(obj => obj.Order === this._POId);
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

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
            console.log(data)
            var getData = data.Data.results;
            if(getData.length > 0){
              var OriginObject = getData.find(item => item.ProductionOrder ===  that._POId);
       
              if(OriginObject){
                console.log(OriginObject)
                that._PassDB = OriginObject
              }

            }
            that._refreshView();

          }.bind(this)
        )
        .catch(function (oError) {
        
          that._refreshView();
          console.log(oError);
        });

        // this._refreshView();
      },
      _refreshView: async function () {
        this.getTable = this.getView().byId("tableDamageP");
        this.getTable.setBusy(true);
        var oModel = this.getView().getModel("DamageP");
        oModel.setProperty("/ComponentTemp", this.removeDuplicateObjects(this._TempModel));
        oModel.setProperty("/FoundMatCode", "");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");

        this.Product = this.getOwnerComponent().getModel("Product");
        this.getView().setModel(this.Product);
        var oFilter = [
          new Filter("ProductionOrder", "EQ", this._POId),
          // new Filter("MRPController", "EQ", "P01"),
        ];

        var getProductList =  this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("MRPController", "StartsWith", "P"),
          new Filter("MRPController", "Contains", "S01"),
        ]);
        var getOdata = this.fetchOdata("ComponentListDamageSet", oFilter);


        getProductList
        .then(
          function (data) {
            var oDataCopie = [...data.Data.results];
            oModel.setProperty("/ProductCodeList", oDataCopie);
            var TableFilterProduct = Fragment.byId(
              this.createId("ProductCode"),
              "ProductCodeDialog"
            );

            TableFilterProduct.setModel(oModel);
          }.bind(this)
        )
        .catch(function (oError) {
          MessageBox.error(oError);
          console.error(oError);
        });

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];
              console.log(oDataCopie)
              var filteredArray = ComponentTemp.filter(obj1 => !oDataCopie.some(obj2 => obj1.Material === obj2.ProductCode));
              var setObjetArray = ""
              if (filteredArray.length > 0) {
                var setFormatCompont = this.formatComponent(filteredArray);
                var merageArr = oDataCopie.concat(setFormatCompont);
                setObjetArray = merageArr;
              } else {
                setObjetArray = oDataCopie;
              }
              this.getTable.setBusy(false);
              oModel.setProperty("/PO", this._PassDB);
              oModel.setProperty("/ComponentList", setObjetArray);
              oModel.refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
          });

    



        // var geBatchChar = new Promise((resolve, reject) => {
        //   var setPath =
        //     "/BatchCharSet(ProductCode='" +
        //     this._PassDB.ProductCode +
        //     "',Batch='" +
        //     this._PassDB.BatchNo +
        //     "')";
        //   console.log(setPath);
        //   this._oModel.read(setPath, {
        //     method: "GET",
        //     success: (oData) => {
        //       console.log(oData);
        //       resolve(oData);
        //     },
        //     error: (oError) => {
        //       console.log(oError);
        //       reject("");
        //     },
        //   });
        // });
        console.log(this._PassDB.BatchNo);
        var getDensity = await new Promise((resolve, reject) => {
          var setPath =
            "/GetDensitySet(Material='" +
            encodeURIComponent(this._PassDB.ProductCode) +
            "',Plant='" +
            encodeURIComponent(this._Plant) +
            "',Batch='" +
            encodeURIComponent(this._PassDB.BatchNo) +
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

        // var ShelfLife = await geBatchChar;

        // var getDenStandard = new Promise((resolve, reject) => {
        //   var setPath =
        //     "/GetStdDensitySet(Material='" + this._PassDB.ProductCode + "')";
        //   console.log(setPath);
        //   this._oModel.read(setPath, {
        //     method: "GET",
        //     success: (oData) => {
        //       console.log(oData);
        //       resolve(oData.Density);
        //     },
        //     error: (oError) => {
        //       console.log(oError);
        //       reject(0);
        //     },
        //   });
        // });
        // console.log(await getDenStandard);
        if (parseFloat(getDensity) === 0) {
          getDensity = await new Promise((resolve, reject) => {
            var setPath =
              "/GetStdDensitySet(Material='" + encodeURIComponent(this._PassDB.ProductCode) + "')";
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
          oModel.setProperty("/Density", getDensity);
        } else {
          oModel.setProperty("/Density", getDensity);
        }
        console.log( oLocalStorage.get("ListPOModel"))
        oModel.setProperty("/EXPLabel", oLocalStorage.get("ListPOModel").EXPLabel);
        oModel.setProperty("/MFGLabel", oLocalStorage.get("ListPOModel").MFGLabel);
        oModel.setProperty("/EraEXP", oLocalStorage.get("ListPOModel").EraEXP);
        oModel.setProperty("/EraMFG", oLocalStorage.get("ListPOModel").EraMFG);
        

        oModel.setProperty("/Manufacture",  oLocalStorage.get("ListPOModel").Manufacture);
        oModel.setProperty("/Expiration",  oLocalStorage.get("ListPOModel").Expiration);
      },
      removeDuplicateObjects: function (arr) {
        return arr.filter((obj, index, self) => {
          console.log(obj)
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

          var setObj = {
            BaseUnit: sItem.BaseUnit,
            Batch: sItem.Batch,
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
            SortString: "",
            Unit: sItem.Unit,
            WithdrawalQty: "",
            temp: true
          };
          setFormat.push(setObj);
        });
        return setFormat
      },
      formatCodeDes:function(sTemp,sCode,sDes){
        var oModel = this.getView().getModel("DamageP");
        var getMatList = oModel.getProperty("/ProductCodeList");
        if(sTemp === true){
          console.log(getMatList)
          const getDes = getMatList.find(obj => obj.ProductCode === sCode);
          console.log(getDes)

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
      refreshTable: function (oModel) {
        oModel.refresh(true);
        var tableDamageP = this.getView().byId("tableDamageP");
        var oBinding = tableDamageP.getBinding("items");
        // var oSorter = [new Sorter("Material", false)];
        // oBinding.sort(oSorter);
      },
      _handleAdd: function (oEvent) {
        var oModel = this.getView().getModel("DamageP");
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
      highlightFormatter: function (sGI, sTemp) {
        if (sTemp === true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI === "New") {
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
      formatDateLabel: function (sOrderType, sLabel, sText) {
        console.log(sLabel)
        if (sOrderType === "FL01") {
          if (sLabel) {
            return sLabel;
          } else {
            return "-"
          }
        } else {
          if (sLabel) {
            return sLabel;
          } else {
            return sText;
          }
        }
      },
      formatDate: function (sDate, EraMFG) {
        var oDateFormat;
        if (EraMFG) {
          var setDateDes;
          if (EraMFG === "Gregorian") {
            setDateDes = "ค.ศ.";
          } else if (EraMFG === "Buddhist") {
            setDateDes = "พ.ศ."
          }

          oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            format: "yMMMd",
            pattern: "dd/MM/YYYY",
            calendarType: EraMFG, // Call a method to get calendarType dynamically
            style: 'long',
            strictParsing: true
          });

          return setDateDes + " " + oDateFormat.format(new Date(sDate));
        } else {
          oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
            format: "yMMMd",
            pattern: "dd/MM/YYYY",
            calendarType: "Gregorian", // Call a method to get calendarType dynamically
            style: 'long',
            strictParsing: true
          });
          return oDateFormat.format(new Date(sDate));
        }
        // return sDate;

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
      _handleEdit: function (oEvent) {
        var DamagePPage = this.getView().byId("DamageP"),
          footerState = DamagePPage.getShowFooter() ? false : true;
        DamagePPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },

      onSelectionChange: function (oEvent) { },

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

      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var sclear = oEvent.getParameter("clearButtonPressed");

        console.log(sclear);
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
            var oModelDamageP = this.getView().getModel("DamageP");
            oModelDamageP.setProperty("/FoundMatCode", oSelectedItem[0].getObject());
            oModel.setProperty("/Material",oSelectedItem[0].getObject());
            oModelDamageP.refresh(true);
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
        var oModel =  this.oDialog.getModel("dialog");
        var oModelDamageP = this.getView().getModel("DamageP");
        var aItems =  oModel.getProperty("/listItem");
        var bFound = aItems.find(function (oItem) {
          var sItemProductCode = oItem.ProductCode;
          return sItemProductCode.includes(sValue);
        });
        // var ProductDes = this._getFragMentbyID("ProductDes");

        console.log(oInput)
        if (!bFound) {
          oInput.setValueState("Error");
          oInput.setValueStateText("ไม่มี Product Code นี้");
          oModelDamageP.setProperty("/FoundMatCode","");
          oModel.setProperty("/Material","");
          oModelDamageP.refresh(true);
          oModel.refresh(true);
          // ProductDes.setValue("");
          Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(false);
        } else {
          console.log(bFound)
          oModelDamageP.setProperty("/FoundMatCode",bFound);
          oModel.setProperty("/Material",bFound);
          oModelDamageP.refresh(true);
          oModel.refresh(true);
          // ProductDes.setValue(bFound.ProductDesc);
          Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(true);
          oInput.setValueState("None"); // Reset the value state if the value is found
        }
      },
      _onSaveButtonPress: function (event) {
        var oModel = this.getView().getModel("DamageP");
        var componentList = oModel.getProperty("/ComponentList");
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        // var ReqDate = this._getFragMentbyID("ReqDate");
        var getObject = oModel.getProperty("/FoundMatCode");
        var filterProductCode = componentList.find((POCode) => POCode.ProductCode === getObject.ProductCode);
        // var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        // var ReqDate = this._getFragMentbyID("ReqDate");

        if (ProductCodeIuput.getValue() == "") {
          ProductCodeIuput.setValueState("Error");
        } else {
          ProductCodeIuput.setValueState("None");
          if(typeof getObject === 'object'){
            if (filterProductCode) {
              MessageBox.warning("Material Code ซ้ำ")
            }else{
              var newComponent = {
                ProductionOrder: this._POId,
                CWM: getObject.CWM,
                ProductCode: getObject.ProductCode,
                ProductName: getObject.ProductDesc,
                RequirementQty: "0.000",
                WithdrawalQty: "0.000",
                Unit: getObject.Unit,
                RequirementDate: this._PassDB.ScheduledDate,
                Plant: getObject.Plant,
                MRPController: getObject.MRPController,
                GI: false,
                BatchFlag:getObject.BatchFlag,
                // ProdnSup: this._getPoCodeObject.getProperty("ProdnSup"),
                MatGrp: getObject.MatGrp,
                OrderItem: "0000",
                temp: true,
              };
              // this._refreshView();
              ProductCodeIuput.setValue("");
              this.oDialog.close();
    
              jQuery.sap
                .storage(jQuery.sap.storage.Type.local)
                .put("ObjModel", newComponent);
    
              this.oRouter.navTo("RouteDamagePDefect", {
                Plant: this._Plant,
                PO: this._POId,
                Combine:this._Combine,
                PC: getObject.ProductCode,
                WorkCenter: this._WorkCenter,
                Date: this._SchedDate,
                // StroLo: StorageLocation,
              });
            }
          }else{
            MessageBox.error("ไม่มี Product Code นี้")
          }
          // console.log(this._getPoCodeObject.getProperty("MatGrp"));
        
        }
      },
      _handleCancelGI: function (oEvent) {
        this._handleUpdateOdata("Cancel");
      },

      _handleDelete: async function (oEvent) {
        this._handleUpdateOdata("Delete");
      },
      _handleUpdateOdata: async function (oType) {
        var oTable = this.getView().byId("tableDamageP");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("DamageP");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var filterList = [];
        var qtyList = [];
        var msgText;
        aSelectedItems.forEach(async function (oItem) {
          var oCell = oItem.getBindingContext("DamageP");
          var obj = oCell.getObject();
          var haveReqQty = parseFloat(obj.RequirementQty) > 0 ? true : false;
          var oFilter = [
            new Filter("Order", "EQ", obj.ProductionOrder),
            new Filter("TransType", "EQ", "01"),
            new Filter("Material", "EQ", obj.ProductCode),
          ];
          if (oType == "Cancel") {
            msgText = "CancelGI";
            if (obj.GI == true) {
              qtyList.push(haveReqQty);
              filterList.push(oFilter);
            } else {
              // oMessage = {
              //   title: "รายการ " + obj.ProductCode,
              //   subtitle: "รายการนี้มีการนำไปออกเอกสารแล้ว ",
              //   type: MessageType.Error,
              //   message: "ลบไม่สำเร็จ",
              //   description:
              //     "รายการนี้มีการนำไปออกเอกสารแล้ว ไม่สามารถลบโปรดทำการกด Cancel GI ก่อนทำการลบ",
              // };
              // getNotis.push(oMessage);
              // that._handleRefresh(oModel);
            }
          } else if (oType == "Delete") {
            msgText = "ลบ";
            if (obj.GI == false) {
              qtyList.push(haveReqQty);
              filterList.push(oFilter);
            } else {
              oMessage = {
                title: "รายการ " + obj.ProductCode,
                subtitle: "รายการนี้มีการนำไปออกเอกสารแล้ว ",
                type: MessageType.Error,
                message: "ลบไม่สำเร็จ",
                description:
                  "รายการนี้มีการนำไปออกเอกสารแล้ว ไม่สามารถลบโปรดทำการกด Cancel GI ก่อนทำการลบ",
              };

              getNotis.push(oMessage);
              that._handleRefresh(oModel);
            }
          }
        });
        if (filterList.length > 0) {
          var upDateList = [];
          const readPromises = filterList.map(async function (oFilter) {
            var result = await that.fetchOdata("ZPPE002LogSet", oFilter);
            return result;
          });
          Promise.all(readPromises)
            .then(async function (results) {
              // console.log(results);
              results.forEach((oResult, index) => {
                if (oResult.Data.results.length > 0) {
                  if (oType == "Cancel") {
                    const filteredResultsCancel = oResult.Data.results.filter(
                      (item) => item.BOM === qtyList[index] && item.GI == true
                    );
                    filteredResultsCancel.forEach((oVal, index2) => {
                      var copieObject = { ...oVal };
                      delete copieObject.ItemSet;
                      delete copieObject.__metadata;
                      copieObject["GI"] = true;
                      if (copieObject["GI"] === true) {
                        upDateList.push(copieObject);
                      }
                    });
                  } else if (oType == "Delete") {
                    const filteredResultsDel = oResult.Data.results.filter(
                      (item) =>
                        item.BOM === qtyList[index] && item.DeleteFlag !== true
                    );
                    filteredResultsDel.forEach((oVal, index2) => {
                      var copieObject = { ...oVal };
                      delete copieObject.ItemSet;
                      delete copieObject.__metadata;
                      copieObject["DeleteFlag"] = true;
                      if (copieObject["DeleteFlag"] === true) {
                        upDateList.push(copieObject);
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
        var DamagePPage = this.getView().byId("DamageP"),
          footerState = DamagePPage.getShowFooter() ? false : true;
        DamagePPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("DamageP");
        oModel.setProperty("/messageNoti", []);
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("DamageP");
        var ProductCode = oCell.getProperty("ProductCode");

        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ObjModel", oCell.getObject());

        this.oRouter.navTo("RouteDamagePDefect", {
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
