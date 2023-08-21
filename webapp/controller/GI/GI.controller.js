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
    library
  ) {
    "use strict";
    var oDateFormat = DateFormat.getInstance({
      pattern: "yyyy-MM-dd",
      style: "medium",
      // calendarType: "Buddhist",
    });
    var oDateFormatDisplay = DateFormat.getInstance({
      pattern: "dd-MM-yyyy",
      style: "medium",
      // calendarType: "Buddhist",
    });
    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.GI.GI", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          // ComponentTemp: [],
          messageNoti: [],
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

        this._StroageDialog = Fragment.load({
          id: this.createId("filterStroage"),
          name: "zppe0021.view.fragment.filterStorageLocation",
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
        // var oEventBus = sap.ui.getCore().getEventBus();
        // oEventBus.subscribe(
        //   "GIBatch",
        //   "DeleteTemp",
        //   this._handleEventTemp,
        //   this
        // );
      },
      // _handleEventTemp: function (sChanel, sEvent, oData) {
      //   var oModel = this.getView().getModel("GI");
      //   var aItems = oModel.getProperty("/ComponentTemp");
      //   aItems.splice(oData.data - 1, 1);
      //   oModel.setProperty("/ComponentTemp", aItems);
      //   this._refreshView();
      // },
      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.oRouter = this.getOwnerComponent().getRouter();

        var oFilter = [new Filter("ProductionOrder", "EQ", this._POId)];
        var getOdata = this.fetchOdata("ComponentListReserSet", oFilter);
        var oDataCopie = [];
        getOdata
          .then(
            function (data) {
              console.log(data.results);
              var oModel = this.getView().getModel("GI");
              oDataCopie = [...data.results];
              var poID = this._POId;
              // var ComponentTemp = oModel
              //   .getProperty("/ComponentTemp")
              //   .filter(function (component) {
              //     return component.ProductionOrder === poID;
              //   });
              // var addTempToDataCopie = oDataCopie.concat(ComponentTemp);
              oModel.setProperty("/PO", this._POId);
              oModel.setProperty("/ComponentList", oDataCopie);
              // sap.ui.getCore().getMessageManager().removeAllMessages();
              // oModel.setProperty("/messageNoti", addTempToDataCopie);
              // var oModel = new JSONModel({
              //   title: "GI",
              //   PO: this._POId,
              //   ComponentList: oDataCopie,
              // });
              // this.getView().setModel(oModel, "GI");
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
        // var getOdata = [];
        // this._oModel.read("/" + "ComponentListReserSet" + "?", {
        //   filters: oFilter,
        //   method: "GET",
        //   success: (oData, respon) => {
        //     console.log(oData.results);
        //     // getOdata = JSON.parse(JSON.stringify(oData.results));
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });

        // var tableGI = this.getView().byId("tableGI");
        // var oBinding = tableGI.getBinding("items");
        // var getFilter = [new Filter("ProductionOrder", "EQ", this._POId)];
        // oBinding.filter(getFilter);

        // this.getView().setModel(oJSOmodel, "mFlushing_COPY");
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
              reject(oError);
            },
          });
        });
      },
      createOdata: function (EntityName, oVal) {
        var that = this;

        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData) => {
              resolve({
                msg: new Message({
                  message: "รายการ " + oVal.ItemNo,
                  type: MessageType.Success,
                  description: "ลบสำเร็จ",
                }),
              });
            },
            error: (oError) => {
              reject({
                msg: new Message({
                  message: "รายการ " + oVal.ItemNo,
                  type: MessageType.Error,
                  description: "ลบไม่สำเร็จ",
                }),
              });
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

        // ,filters :[ { path : 'Plant', operator : 'EQ', value1 : '2001'}]
      },
      _formatDate: function (sVal) {
        // console.log(oDateFormatDisplay.format(new Date(sVal)));
        // console.log(sVal);
        // console.log(new Date(sVal));
        return oDateFormatDisplay.format(new Date(sVal));
      },
      _handleEdit: function (oEvent) {
        var GIPage = this.getView().byId("GI"),
          footerState = GIPage.getShowFooter() ? false : true;
        GIPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },
      _onCancel: function (oEvent) {
        var GIPage = this.getView().byId("GI"),
          TableGI = this.getView().byId("tableGI");
        GIPage.setShowFooter(false);
        TableGI.setMode("None");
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
        getPageTitle.setText("Order(" + count + ")");
      },

      _onHelpRequest: function (oEvent, oDailogName) {
        var sInputValue = oEvent.getSource().getValue();
        if (oDailogName == "Code") {
          var ProductCodeDialog = Fragment.byId(
            this.createId("ProductCode"),
            "ProductCodeDialog"
          );

          var oBinding = ProductCodeDialog.getBinding("items");
          var getFilter = [new Filter("Plant", "Contains", this._Plant)];

          oBinding.filter(getFilter);
          this._ProductCodeDialog.then(function (oDialog) {
            oDialog
              .getBinding("items")
              .filter([
                new Filter("ProductCode", FilterOperator.Contains, sInputValue),
              ]);
            oDialog.open(sInputValue);
          });
        } else if (oDailogName == "Stroage") {
          var that = this;

          this._StroageDialog.then(function (oDialog) {
            oDialog
              .getBinding("items")
              .filter([
                new Filter("Plant", FilterOperator.Contains, that._Plant),
              ]);
            oDialog.open(sInputValue);
          });
        }
      },

      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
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
            console.log(oSelectedItem[0].getObject());
            this._getPoCodeObject = oSelectedItem[0];
          }
        }
      },
      _getFragMentbyID: function (sID) {
        var result = Fragment.byId(this.createId("addPoFragment"), sID);
        return result;
      },
      _onSaveButtonPress: function (event) {
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        // var EntryQty = this._getFragMentbyID("EntryQty");
        var ReqDate = this._getFragMentbyID("ReqDate");

        if (ProductCodeIuput.getValue() == "") {
          ProductCodeIuput.setValueState("Error");
        } else {
          ProductCodeIuput.setValueState("None");
          // var oModel = this.getView().getModel("GI");

          // var aComponentList = oModel.getProperty("/ComponentTemp");

          var newComponent = {
            ProductionOrder: this._POId,
            ProductCode: this._getPoCodeObject.getProperty("ProductCode"),
            // StorageLocation: "",
            ProductName: this._getPoCodeObject.getProperty("ProductDesc"),
            RequirementQty: "0.000",
            WithdrawalQty: "0.000",
            Unit: this._getPoCodeObject.getProperty("Unit"),
            RequirementDate: ReqDate.getValue(),
            // FinalIssue: "",
            Plant: this._getPoCodeObject.getProperty("Plant"),
            MRPController: this._getPoCodeObject.getProperty("MRPController"),
            GI: false,
            BatchFlag: this._getPoCodeObject.getProperty("BatchFlag"),
            temp: true,
            // tempIndex: aComponentList.length + 1,
          };
          // console.log(newComponent);
          // aComponentList.push(newComponent);
          this._refreshView();
          // this.getView().getModel("GI").refresh(true);
          // var that = this;
          this.oDialog.close();
          this.getOwnerComponent()
            .getModel("GIModel")
            .setProperty("/component", newComponent, null, true);
          this.oRouter.navTo("RouteGIBatch", {
            Plant: this._Plant,
            PO: this._POId,
            PC: this._getPoCodeObject.getProperty("ProductCode"),
          });
          // MessageBox.confirm(
          //   "รายการ " +
          //     this._getPoCodeObject.getProperty("ProductCode") +
          //     " ทำการสร้างสำเร็จต้องการเพิ่มรายการ Batch หรือไม่",
          //   {
          //     actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          //     emphasizedAction: MessageBox.Action.OK,
          //     onClose: function (sAction) {
          //       if (sAction === sap.m.MessageBox.Action.OK) {
          //         // console.log(this.oDialog);
          //         // Perform actions here after the user clicks OK
          //         that.oDialog.close();
          //         that
          //           .getOwnerComponent()
          //           .getModel("GIModel")
          //           .setProperty("/component", newComponent, null, true);
          //         that.oRouter.navTo("RouteGIBatch", {
          //           Plant: that._Plant,
          //           PO: that._POId,
          //           PC: that._getPoCodeObject.getProperty("ProductCode"),
          //           // StroLo: StorageLocation,
          //         });
          //       } else {
          //         that.oDialog.close();
          //       }
          //     },
          //   }
          // );
        }
      },
      _handleDelete: function (oEvent) {
        var oTable = this.getView().byId("tableGI");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("GI");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        aSelectedItems.forEach(function (oItem) {
          var oCell = oItem.getBindingContext("GI");
          var obj = oCell.getObject();
          if (obj.GI == false) {
            if (parseFloat(obj.RequirementQty) > 0) {
              oMessage = new Message({
                message: "รายการ " + obj.ProductCode,
                type: MessageType.Error,
                description: "รายการที่มีค่า Requirement Qty ไม่สามารถลบได้",
              });
            } else {
              console.log(obj);
              // var oFilter = [
              //   new Filter("Order", "EQ", this._POId),
              //   new Filter("TransType", "EQ", "01"),
              //   new Filter("Material", "EQ", obj.ProductCode),
              // ];
              // var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
              // var copieObject = {
              //   ...obj,
              // };
              //     component={
              //       "ProductionOrder": "110000000001",
              //       "ProductCode": "R000000001",
              //       "StorageLocation": "",
              //       "ProductName": "Base Oil #1 (PSP)",
              //       "RequirementQty": "0.000",
              //       "WithdrawalQty": "0.000",
              //       "Unit": "Z02",
              //       "RequirementDate": "0000-00-00",
              //       "FinalIssue": "",
              //       "Plant": "2001",
              //       "MRPController": "R01",
              //       "GI": "",
              //       "BatchFlag": "X"
              //   }
              //   batch ={
              //     "Order": "110000000001",
              //     "TransType": "01",
              //     "Material": "R000000001",
              //     "ItemNo": "00003",
              //     "OrderType": "",
              //     "MRPController": "R01",
              //     "ProdnSup": "",
              //     "DocDate": "20230605",
              //     "PostingDate": "00000000",
              //     "Plant": "2001",
              //     "Location": "",
              //     "Batch": "",
              //     "Qty": "2.000",
              //     "Unit": "Z02",
              //     "MVTType": "261",
              //     "ItemText": "Base Oil #1 (PSP)",
              //     "DeleteFlag": "",
              //     "GI": "",
              //     "Mode": ""
              // }
              //     var oFilter = [
              //       new Filter("Order", "EQ", obj.ProductionOrder),
              //       new Filter("TransType", "EQ", "01"),
              //       new Filter("Material", "EQ", obj.ProductCode),
              //     ];
              // var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
              // var copieObject = { ...obj };
              // delete copieObject.temp;
              // delete copieObject.tempIndex;
              // copieObject.DeleteFlag = "X";
              // this._oModel.create("/ComponentListReserSet", copieObject, {
              //   method: "POST",
              //   success: function (oData, response) {
              //     console.log(response)
              //   },
              //   error: function (oError) {
              //     console.log("oError", oError);
              //   },
              // });
              // if (obj.temp === true) {
              //   oMessage = new Message({
              //     message: "รายการ " + obj.ProductCode,
              //     type: MessageType.Success,
              //     description: "ลบสำเร็จ",
              //   });
              // } else {
              // }
            }
          } else {
            oMessage = new Message({
              message: "รายการ " + obj.ProductCode,
              type: MessageType.Error,
              description:
                "รายการนี้มีการนำไปออกเอกสารแล้ว ไม่สามารถลบโปรดทำการกด Cancel GI ก่อนทำการลบ",
            });
          }
          getNotis.push(oMessage);
        });
        this._handleRefresh(oModel);
      },
      _handleRefresh: function (oModel) {
        this._refreshView();
        this.getView().getModel("GI").refresh(true);
        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_MessageGI"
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
        var oCell = oEvent.getSource().getBindingContext("GI");
        console.log(oCell.getObject());
        var ProductCode = oCell.getProperty("ProductCode");

        //MRPController คือตัวบอกว่าจะแสดงหน้าจอ batch ยังไงตามด้านบนที่พี่ชัยบอก
        var MRPController = oCell.getProperty("MRPController");
        //กรณี component ที่มี RequirementQty ก่อนหน้า ถ้าไม่มีข้อมูล Return กลับไปให้ ให้เอาข้อมูลจากหน้า ComponentList มาแสดง
        var reqQty = oCell.getProperty("RequirementQty");
        var widQty = oCell.getProperty("WithdrawalQty");
        var StorageLocation = oCell.getProperty("StorageLocation");

        this.getOwnerComponent()
          .getModel("GIModel")
          .setProperty("/component", oCell.getObject(), null, true);
        this.oRouter.navTo("RouteGIBatch", {
          Plant: this._Plant,
          PO: this._POId,
          PC: ProductCode,
          // StroLo: StorageLocation,
        });
      },
    });
  }
);
