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
    Sorter
  ) {
    "use strict";
    var oDateFormat = DateFormat.getInstance({
      pattern: "yyyy-MM-dd",
      style: "medium",
      // calendarType: "Buddhist",
    });

    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);

    return BaseController.extend("zppe0021.controller.TimeCon.TimeCon", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          ProductCodeList: [],
          messageNoti: [],
        });
        this.getView().setModel(oModel, "TimeCon");
        this.oRouter
          .getRoute("RouteTimeCon")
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
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");

          this._currentPO;
          if( this._Combine !== " "){
            this._currentPO  = oEvent.getParameter("arguments").Combine;
            this._PassDB =oLocalStorage.get("ListCombineModel");
          }else{
            this._PassDB =oLocalStorage.get("ListPOModel");
            this._currentPO = oEvent.getParameter("arguments").PO;
  
          }

          this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

        this._reFetchOrder();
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
            console.log(data)
            var getData = data.Data.results;
            if(getData.length > 0){
              var curentOrderObject = getData.find(item => item.ProductionOrder ===  that._currentPO);
              var OriginObject = getData.find(item => item.ProductionOrder ===  that._POId);
              if(curentOrderObject){
                console.log(curentOrderObject)
                that._PassDB = curentOrderObject;
              }
              if(OriginObject){
                console.log(OriginObject)
                that._POModel = OriginObject
              }

            }
            that._refreshView();

          }.bind(this)
        )
        .catch(function (oError) {
        
          that._refreshView();
          console.log(oError);
        });


      },
      _refreshView: function () {
        this.getTable = this.getView().byId("tableTimeCon");
        this.getTable.setBusy(true);
        var oModel = this.getView().getModel("TimeCon");
        var oFilter = [new Filter("Order", "EQ", this._currentPO)];
        oModel.setProperty("/PO", this._currentPO);
        oModel.setProperty("/POInfo", this._PassDB);
        var getOdata = this.fetchOdata("OperationListSet", oFilter);
        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];
              oDataCopie.sort((a, b) => {
                if (a.WorkCenter < b.WorkCenter) {
                    return -1;
                }
                if (a.WorkCenter > b.WorkCenter) {
                    return 1;
                }
                return 0;
            });
            oDataCopie.forEach((item) => {
              item["titleActive"] = false;
              item["vAlign"] = "Middle";
              item["selected"] = false;
              item["LastIndex"] = false;
          });

              this.getTable.setBusy(false);
              console.log(oDataCopie);
              var totalPlanConfirm = oDataCopie.reduce((sum, val) => {
                var qty = parseFloat(val.PlanConfirm);
                var valudNumber = typeof qty === 'number' && !Number.isNaN(qty)
                return valudNumber ? sum + qty : sum;
              }, 0);
              var totalConfirm = oDataCopie.reduce((sum, val) => {
                var qty = parseFloat(val.Confirm);
                var valudNumber = typeof qty === 'number' && !Number.isNaN(qty)
                return valudNumber ? sum + qty : sum;
              }, 0);


              if(oDataCopie.length > 0){
                var object = {
                  Confirm:totalConfirm.toFixed(3),
                  Operation: "",
                  OperationText: "",
                  Order: oDataCopie[0].Order,
                  PlanConfirm: totalPlanConfirm.toFixed(3),
                  PlanConfirmUnit:oDataCopie[0].PlanConfirmUnit,
                  WorkCenter:"Sum",
                  titleActive: true,
                  vAlign: "Bottom",
                  selected: true,
                  LastIndex: true
                }
                oDataCopie.push(object);
              }
        

              oModel.setProperty("/ComponentList", oDataCopie);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
          });
      },

      fetchOdata: function (EntityName, oFilter) {
        console.log(oFilter)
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
              console.log(oError)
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
      refreshTable: function (oModel) {
        oModel.refresh(true);
        var tableGI = this.getView().byId("tableGI");
        var oBinding = tableGI.getBinding("items");
        var oSorter = [new Sorter("Material", false)];
        oBinding.sort(oSorter);
      },
      _handleAdd: function (oEvent) {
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
            this.oDialog.open();
            Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(
              false
            );
          }.bind(this)
        );
      },
      ColumnType: function (sLastIndex) {
        if (sLastIndex && sLastIndex === true) {
          return "Inactive";
        } else {
          return "Navigation";
        }
      },

      _onInputSelectItem: function (oEvent) {
        console.log(oEvent);
      },
      _handleEdit: function (oEvent) {
        var GIPage = this.getView().byId("GI"),
          footerState = GIPage.getShowFooter() ? false : true;
        GIPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },
      FormatCostCenter: function (sVal) {
        if (sVal !== undefined) {
          sVal = sVal.replace(/^0+/, "");
        }
        return sVal;
      },
      highlightFormatter: function (sGI) {
      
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
        

      },
      statusFormatter: function (sGI) {
        if(sGI){
          return sGI;

        }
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
      _convertDate: function (decimalHours) {
        // Extract the integer part for hours
        const hours = Math.floor(decimalHours);

        // Extract the fractional part and convert to minutes
        const minutes = Math.round((decimalHours - hours) * 60);

        // Format the output as "X H, Y MIN"
        return `${hours} H, ${minutes} MIN`;
      },

      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setText("Operation(" + count + ")");
      },

      _onHelpRequest: function (oEvent, oDailogName) {
        var sInputValue = oEvent.getSource().getValue();
        if (oDailogName == "Code") {
          this._ProductCodeDialog.then(function (oDialog) {
            // oDialog
            //   .getBinding("items")
            //   .filter([
            //     new Filter("ProductCode", FilterOperator.Contains, sInputValue),
            //   ]);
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
            new Filter("ProductCode", FilterOperator.Contains, sValue)
          );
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
            var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
            ProductCodeIuput.setValue(
              oSelectedItem[0].getProperty("ProductCode")
            );

            var ProductDes = this._getFragMentbyID("ProductDes");
            ProductDes.setValue(oSelectedItem[0].getProperty("ProductDesc"));

            var ReqDate = this._getFragMentbyID("ReqDate");
            ReqDate.setValue(oDateFormat.format(new Date()));
            // console.log(oSelectedItem[0].getObject());
            this._getPoCodeObject = oSelectedItem[0];
          }
        }
      },
      _onFilterCancel: function (oEvent, oDailogName) {
        var getSlectedItem = oEvent.getSource()._table.getSelectedItem();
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

      _handleCancelGI: function (oEvent) {
        this._handleUpdateOdata("Cancel");
      },

      _handleDelete: async function (oEvent) {
        this._handleUpdateOdata("Delete");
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
        var msgText;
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
                console.log(upDateList);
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
        this._reFetchOrder();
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
        var oModel = this.getView().getModel("GI");
        oModel.setProperty("/messageNoti", []);
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("TimeCon");
        var ProductCode = oCell.getProperty("Operation");
        console.log(oCell);

        this.getOwnerComponent()
          .getModel("ObjModel")
          .setProperty("/component", oCell.getObject(), null, true);

        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ObjModel", oCell.getObject());

        this.oRouter.navTo("RouteTimeConPO", {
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
