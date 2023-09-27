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
    return BaseController.extend("zppe0021.controller.DamageP.DamageP", {
      onInit() {
        // this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this.getView().setModel(this._oModel);\

        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          ProductCodeList: [],
          messageNoti: [],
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
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._PassDB = this.getOwnerComponent()
          .getModel("ListPOModel")
          .getProperty("/component");
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        var oModel = this.getView().getModel("DamageP");
        this.Product = this.getOwnerComponent().getModel("Product");
        this.getView().setModel(this.Product);
        var oFilter = [
          new Filter("ProductionOrder", "EQ", this._POId),
          new Filter("MRPController", "EQ", "P01"),
        ];

        var getOdata = this.fetchOdata("ComponentListDamageSet", oFilter);
        var getProductList = this.fetchOdata("ProductListSet", [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("MRPController", "EQ", "P01"),
        ]);

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];
              console.log(oDataCopie);
              oModel.setProperty("/PO", this._POId);
              oModel.setProperty("/ComponentList", oDataCopie);
              oModel.refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getProductList
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];
              console.log(oDataCopie);
              oModel.setProperty("/ProductCodeList", oDataCopie);
              var TableFilterProduct = Fragment.byId(
                this.createId("ProductCode"),
                "ProductCodeDialog"
              );

              TableFilterProduct.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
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
      _onInputSelectItem: function (oEvent) {
        console.log(oEvent);
      },
      _handleEdit: function (oEvent) {
        var DamagePPage = this.getView().byId("DamageP"),
          footerState = DamagePPage.getShowFooter() ? false : true;
        DamagePPage.setShowFooter(footerState);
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
      FormatCostCenter: function (sVal) {
        var result = sVal.replace(/^0+/, "");
        return result;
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

            // var ReqDate = this._getFragMentbyID("ReqDate");
            // ReqDate.setValue(oDateFormat.format(new Date()));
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
      _onSaveButtonPress: function (event) {
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        // var ReqDate = this._getFragMentbyID("ReqDate");

        if (ProductCodeIuput.getValue() == "") {
          ProductCodeIuput.setValueState("Error");
        } else {
          ProductCodeIuput.setValueState("None");
          // console.log(this._getPoCodeObject.getProperty("MatGrp"));
          var newComponent = {
            ProductionOrder: this._POId,
            ProductCode: this._getPoCodeObject.getProperty("ProductCode"),
            ProductName: this._getPoCodeObject.getProperty("ProductDesc"),
            RequirementQty: "0.000",
            WithdrawalQty: "0.000",
            Unit: this._getPoCodeObject.getProperty("Unit"),
            RequirementDate: this._PassDB.ScheduledDate,
            Plant: this._getPoCodeObject.getProperty("Plant"),
            MRPController: this._getPoCodeObject.getProperty("MRPController"),
            GI: false,
            BatchFlag: this._getPoCodeObject.getProperty("BatchFlag"),
            MatGrp: this._getPoCodeObject.getProperty("MatGrp"),
            temp: true,
          };
          // this._refreshView();
          ProductCodeIuput.setValue("");
          this.oDialog.close();
          this.getOwnerComponent()
            .getModel("ObjModel")
            .setProperty("/component", newComponent, null, true);

          this.oRouter.navTo("RouteDamagePDefect", {
            Plant: this._Plant,
            PO: this._POId,
            PC: this._getPoCodeObject.getProperty("ProductCode"),
            WorkCenter: this._WorkCenter,
            Date: this._SchedDate,
            // StroLo: StorageLocation,
          });
          // MessageBox.confirm(
          //   "รายการ " +
          //     this._getPoCodeObject.getProperty("ProductCode") +
          //     " ทำการสร้างสำเร็จต้องการเพิ่มรายการ Batch หรือไม่",
          //   {
          //     actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          //     emphasizedAction: MessageBox.Action.OK,
          //     onClose: function (sAction) {

          //     },
          //   }
          // );
        }
      },
      _handleCancelGI: function (oEvent) {
        this._handleUpdateOdata("Cancel");
      },

      _handleDelete: async function (oEvent) {
        this._handleUpdateOdata("Delete");
        // var oTable = this.getView().byId("tableGI");
        // var aSelectedItems = oTable.getSelectedItems();
        // var oModel = this.getView().getModel("GI");
        // oModel.setProperty("/messageNoti", []);
        // var getNotis = oModel.getProperty("/messageNoti");
        // var oMessage;
        // var that = this;
        // this._oModel.setUseBatch(true);
        // var filterList = [];
        // var qtyList = [];
        // aSelectedItems.forEach(async function (oItem) {
        //   var oCell = oItem.getBindingContext("GI");
        //   var obj = oCell.getObject();
        //   var haveReqQty = parseFloat(obj.RequirementQty) > 0 ? true : false;

        //   if (obj.GI == false) {
        //     var oFilter = [
        //       new Filter("Order", "EQ", obj.ProductionOrder),
        //       new Filter("TransType", "EQ", "01"),
        //       new Filter("Material", "EQ", obj.ProductCode),
        //     ];
        //     qtyList.push(haveReqQty);
        //     filterList.push(oFilter);
        //   } else {
        //     oMessage = {
        //       title: "รายการ " + obj.ProductCode,
        //       subtitle: "รายการนี้มีการนำไปออกเอกสารแล้ว ",
        //       type: MessageType.Error,
        //       message: "ลบไม่สำเร็จ",
        //       description:
        //         "รายการนี้มีการนำไปออกเอกสารแล้ว ไม่สามารถลบโปรดทำการกด Cancel GI ก่อนทำการลบ",
        //     };

        //     getNotis.push(oMessage);
        //     that._handleRefresh(oModel);
        //   }
        // });
        // if (filterList.length > 0) {
        //   var delList = [];
        //   const readPromises = filterList.map(async function (oFilter) {
        //     var result = await that.fetchOdata("ZPPE002LogSet", oFilter);
        //     return result;
        //   });
        //   Promise.all(readPromises)
        //     .then(async function (results) {
        //       // console.log(results);
        //       results.forEach((oResult, index) => {
        //         console.log(qtyList[index]);
        //         if (oResult.Data.results.length > 0) {
        //           const filteredResults = oResult.Data.results.filter(
        //             (item) =>
        //               item.BOM === qtyList[index] && item.DeleteFlag !== true
        //           );
        //           filteredResults.forEach((oVal, index2) => {
        //             var copieObject = { ...oVal };
        //             delete copieObject.ItemSet;
        //             delete copieObject.__metadata;
        //             copieObject["DeleteFlag"] = true;
        //             if (copieObject["DeleteFlag"] === true) {
        //               delList.push(copieObject);
        //             }
        //           });
        //         } else {
        //           oMessage = {
        //             title: "รายการ " + oResult.Filter[2].oValue1,
        //             subtitle: "ไม่มีรายการ Batch ให้ลบ",
        //             type: MessageType.Error,
        //             message: "ลบไม่สำเร็จ",
        //             description: "ไม่มีรายการ Batch ให้ลบ",
        //           };

        //           getNotis.push(oMessage);
        //           that._handleRefresh(oModel);
        //         }
        //       });
        //       if (delList.length > 0) {
        //         var deltetFetch = await that.createOdata("ZPPE002LogSet", {
        //           ItemSet: delList,
        //         });
        //         deltetFetch.forEach((msg, index3) => {
        //           getNotis.push(msg);
        //           if (deltetFetch.length == index3 + 1) {
        //             that._handleRefresh(oModel);
        //           }
        //         });
        //       } else {
        //       }
        //     })
        //     .catch((error) => {
        //       console.error("Error during read operations:", error);
        //     });
        // }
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

        //MRPController คือตัวบอกว่าจะแสดงหน้าจอ batch ยังไงตามด้านบนที่พี่ชัยบอก
        var MRPController = oCell.getProperty("MRPController");
        //กรณี component ที่มี RequirementQty ก่อนหน้า ถ้าไม่มีข้อมูล Return กลับไปให้ ให้เอาข้อมูลจากหน้า ComponentList มาแสดง
        var reqQty = oCell.getProperty("RequirementQty");
        var widQty = oCell.getProperty("WithdrawalQty");
        var StorageLocation = oCell.getProperty("StorageLocation");

        this.getOwnerComponent()
          .getModel("ObjModel")
          .setProperty("/component", oCell.getObject(), null, true);
        this.oRouter.navTo("RouteDamagePDefect", {
          Plant: this._Plant,
          PO: this._POId,
          PC: ProductCode,
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
          // StroLo: StorageLocation,
        });
      },
      // _onItemPress: function (oEvent) {
      //   var oCell = oEvent.getSource().getBindingContext("Product");
      //   var Order = oCell.getProperty("ItemNo");
      //   this.oRouter.navTo("RouteDamagePDefect", {
      //     Plant: this._Plant,
      //     PO: this._POId,
      //     Order: Order,
      //   });
      //   // this.oRouter.navTo("RouteDetailItem", {
      //   //   PO: this._POId,
      //   //   para: this._para,
      //   //   Item: this._Item,
      //   //   ItemNo: oData.ItemNo,
      //   // });
      // },
      // _onEditList: function () {
      //   // stepInputID.getItems()[0].getContent()[0].getItems()[1].set

      //   const checkFalse = [];
      //   Object.entries(this.arrCheckBox).forEach(([key, value]) => {
      //     var getCheckBox = this.getView().byId(value.checkBoxID);
      //     var getButtonDrillDown = this.getView().byId(value.ButtonID);
      //     checkFalse.push(getCheckBox.getSelected());
      //     if (getCheckBox.getSelected() == true) {
      //       if (value.name == "PSP") {
      //         this.drillStatePSP = false;
      //       } else if (value.name == "Supplier") {
      //         this.drillStateSupplier = false;
      //       }
      //       getCheckBox.setEditable(false);
      //       getButtonDrillDown.firePress();

      //       var stepInputList = this.getView().byId(value.listID).getItems();
      //       Object.entries(stepInputList).forEach(([keyList, valueList]) => {
      //         var stepInput = valueList.getContent()[0].getItems()[1];
      //         stepInput.setEditable(true);
      //       });
      //     } else {
      //       if (value.name == "PSP") {
      //         this.drillStatePSP = true;
      //       } else if (value.name == "Supplier") {
      //         this.drillStateSupplier = true;
      //       }
      //       getCheckBox.setEditable(true);
      //       getButtonDrillDown.firePress();
      //     }
      //   });
      //   var checker = (checkFalse) => checkFalse.every((val) => val === false);
      //   if (checker(checkFalse) !== true) {
      //     this.objPage.setShowFooter(true);
      //   }
      // },

      // _onSavePress: function () {
      //   this.objPage.setShowFooter(false);
      //   Object.entries(this.arrCheckBox).forEach(([key, value]) => {
      //     var getCheckBox = this.getView().byId(value.checkBoxID);
      //     getCheckBox.setEditable(true);
      //     var stepInputList = this.getView().byId(value.listID).getItems();
      //     Object.entries(stepInputList).forEach(([keyList, valueList]) => {
      //       var stepInput = valueList.getContent()[0].getItems()[1];
      //       stepInput.setEditable(false);
      //     });
      //   });
      // },
      // _onCancelPress: function () {
      //   this.objPage.setShowFooter(false);
      //   Object.entries(this.arrCheckBox).forEach(([key, value]) => {
      //     var getCheckBox = this.getView().byId(value.checkBoxID);
      //     getCheckBox.setEditable(true);
      //     var stepInputList = this.getView().byId(value.listID).getItems();
      //     Object.entries(stepInputList).forEach(([keyList, valueList]) => {
      //       var stepInput = valueList.getContent()[0].getItems()[1];
      //       stepInput.setEditable(false);
      //     });
      //   });
      // },
      // _onDrillDown: function (oEvent, oType) {
      //   var iCon, ListNode, setVisible;

      //   if (oType == "PSP") {
      //     ListNode = this.getView().byId("_IDGenListDefectPSP");
      //     this.drillStatePSP = this.drillStatePSP ? false : true;
      //     if (this.drillStatePSP == true) {
      //       iCon = "sap-icon://slim-arrow-down";
      //     } else {
      //       iCon = "sap-icon://slim-arrow-right";
      //     }
      //     oEvent.getSource().setIcon(iCon);
      //     ListNode.setVisible(this.drillStatePSP);
      //   } else if (oType == "Supplier") {
      //     ListNode = this.getView().byId("_IDGenListDefectSupplier");
      //     this.drillStateSupplier = this.drillStateSupplier ? false : true;
      //     if (this.drillStateSupplier == true) {
      //       iCon = "sap-icon://slim-arrow-down";
      //     } else {
      //       iCon = "sap-icon://slim-arrow-right";
      //     }
      //     oEvent.getSource().setIcon(iCon);
      //     ListNode.setVisible(this.drillStateSupplier);
      //   }
      // },
      // FormatterDefect: function (value) {
      //   var data = value;
      //   var sum = 0;
      //   if (data !== null) {
      //     sum = value.reduce(function (acc, obj) {
      //       return acc + obj.DefectCount;
      //     }, 0);
      //   }
      //   return sum;
      //   // return sum;
      // },
    });
  }
);
