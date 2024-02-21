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
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();

        var oModel = new JSONModel({
          PO: "",
          GR: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          messageNoti: [],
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
      },
      _onProductMatched: function (oEvent) {
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = oLocalStorage.get("ListPOModel");
        this._TempModel = oLocalStorage.get("TempModel").GR.filter(obj => obj.Order === this._POId);
        this._onClearMsg();
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableGR");
        var oModel = this.getView().getModel("GR");
        oModel.setProperty("/PO", this._POId);
        oModel.setProperty("/GR", this._PassDB);
        oModel.setProperty("/ComponentTemp", this.removeDuplicateObjects(this._TempModel));
        var ComponentTemp = oModel.getProperty("/ComponentTemp");

        this.getTable.setBusy(true);
        var oFilter = [
          new Filter("ProductionOrder", "EQ", this._POId),
          new Filter("TransType", "EQ", "02"),
          // new Filter("TransType", "NotContains", "02"),
        ];

        var getOdata = this.fetchOdata("ComponentListGRSet", oFilter);
        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._Plant),
        ]);

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];
              console.log(oDataCopie);
              var filteredArray = ComponentTemp.filter(obj1 => !oDataCopie.some(obj2 => obj1.Material === obj2.ProductCode));
              if (filteredArray.length > 0) {
                var setFormatCompont = this.formatComponent(filteredArray);
                var merageArr = oDataCopie.concat(setFormatCompont);
                oModel.setProperty("/ComponentList", merageArr);
              } else {
                oModel.setProperty("/ComponentList", oDataCopie);
              }
              // let filteredArray = oDataCopie.filter(
              //   (obj) => obj.TransType === "02"
              // );

              this.getTable.setBusy(false);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
          });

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

          console.log(sItem.DocDate)
          var setObj = {
            BatchFlag: true,
            CWM: sItem.CWM,
            GR: false,
            MRPController: sItem.MRPController,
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
      FormatCostCenter: function (sVal) {
        var result = sVal.replace(/^0+/, "");
        return result;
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
            var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
            var sFormattedValue = this.FormatCostCenter(
              oSelectedItem[0].getProperty("ProductCode")
            );
            ProductCodeIuput.setValue(sFormattedValue);

            var ProductDes = this._getFragMentbyID("ProductDes");
            ProductDes.setValue(oSelectedItem[0].getProperty("ProductDesc"));

            this._getPoCodeObject = oSelectedItem[0];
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
      _onSaveButtonPress: function (event) {
        var oModel = this.getView().getModel("GR");
        var componentList = oModel.getProperty("/ComponentList");
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        var ReqDate = this._getFragMentbyID("ReqDate");
        var filterProductCode = componentList.find((POCode) => POCode.ProductCode === this._getPoCodeObject.getProperty("ProductCode"));
        if (ProductCodeIuput.getValue() == "") {
          ProductCodeIuput.setValueState("Error");
        } else {
          ProductCodeIuput.setValueState("None");

          var newComponent = {
            OrderItem: "0000",
            ProductionOrder: this._POId,
            ProductCode: this._getPoCodeObject.getProperty("ProductCode"),
            ProductName: this._getPoCodeObject.getProperty("ProductDesc"),
            CWM: this._getPoCodeObject.getProperty("CWM"),
            RequirementQty: "0.000",
            WithdrawalQty: "0.000",
            BaseUnit: this._getPoCodeObject.getProperty("Unit"),
            Unit: this._getPoCodeObject.getProperty("Unit"),
            RequirementDate: this._PassDB.ScheduledDate,
            Plant: this._getPoCodeObject.getProperty("Plant"),
            MRPController: this._getPoCodeObject.getProperty("MRPController"),
            ProdnSup: this._getPoCodeObject.getProperty("ProdnSup"),
            MatGrp: this._getPoCodeObject.getProperty("MatGrp"),
            GI: false,
            BatchFlag: this._getPoCodeObject.getProperty("BatchFlag"),
            temp: true,
          };
          // this._refreshView();
          ProductCodeIuput.setValue("");
          this.oDialog.close();

          oLocalStorage.put("ObjModel", newComponent);
          if (filterProductCode) {
            MessageBox.warning("Material Code ซ้ำ")
          } else {
            this.oRouter.navTo("RouteGRBatch", {
              Plant: this._Plant,
              PO: this._POId,
              PC: this._getPoCodeObject.getProperty("ProductCode"),
              WorkCenter: this._WorkCenter,
              Date: this._SchedDate,
            });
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
                console.log(data.ItemSet.results);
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
              console.log(results);
              // console.log(results);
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
          if (sGI == true) {
            return sap.ui.core.MessageType.Success;
          } else {
            return sap.ui.core.MessageType.None;
          }
        }

      },
      statusFormatter: function (sGI, sTemp) {
        if (sTemp === true) {
          return "New";
        } else {
          if (sGI == true) {
            return "Approved";
          } else {
            return "";
          }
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
          PC: ProductCode,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
          // StroLo: StorageLocation,
        });
      },
    });
  }
);
