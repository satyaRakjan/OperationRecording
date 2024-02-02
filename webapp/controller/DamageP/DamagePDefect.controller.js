sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/m/MessageBox",
    "zppe0021/baseController/formatDateInput",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Fragment,
    library,
    Message,
    MessageBox,
    formatDateInput
  ) {
    "use strict";

    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.DamageP.DamagePDefect", {
      onInit() {
        // this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this.getView().setModel(this._oModel);
        var oModel = new JSONModel({
          PO: "",
          Defect: "",
          // Batch: "",
          Sloc: "",
          Batch: "DAMAGE",
          ComponentList: [],
          ComponentTemp: [],
          masterHelpList: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
        });

        this.getView().setModel(oModel, "Defect");
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteDamagePDefect")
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

        this._BatchNoDialog = Fragment.load({
          id: this.createId("filterBatch"),
          name: "zppe0021.view.fragment.filterBatchNo",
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
        this._PlantId = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ObjModel");

        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("listId");
        this.getTable.setBusy(true);
        var oModel = this.getView().getModel("Defect");
        oModel.setProperty("/PO", this._POId);
        oModel.setProperty("/Defect", this._PassDB);
        var oDataPromises = [];
        console.log(this._PassDB);
        var filter = [new Filter("MatGrp", "EQ", this._PassDB.MatGrp)];
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "04"),
          new Filter("Material", "EQ", this._PCId),
        ];
        // this.fetchOdata("ZPPE002LogSet", [
        //   new Filter("Order", "EQ", this._POId),
        //   new Filter("TransType", "EQ", "04"),
        // ]).then(function (results) {
        //   console.log(results);
        // });
        // this.fetchOdata("MasterHelpSet", []).then(function (results) {
        //   console.log(results);
        // });
        var filterHelpBatch = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductCode", "EQ", this._PCId),
        ];
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterHelpBatch);
        var getStorageList = this.fetchOdata("SlocHelpSet", [
          new Filter("Plant", "EQ", this._PlantId),
        ]);

        getStorageList
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
              oModel.setProperty("/StorageList", oDataCopie);
              var TableFilterStroage = Fragment.byId(
                this.createId("filterStroage"),
                "StorageLocationDialog"
              );
              TableFilterStroage.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.log(oError);
          });

        getBatchHelpList
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
              oModel.setProperty("/BatchHelpList", oDataCopie);
              var TableFilterBatch = Fragment.byId(
                this.createId("filterBatch"),
                "BatchNoDialog"
              );
              // var filterBatch = oDataCopie.find(function (obj) {
              //   return obj.Batch === defaultBatch.Batch;
              // });
              // console.log(filterBatch);
              // defaultBatch.Location = filterBatch.StorageLocation;
              // // console.log(defaultBatch.Location);
              TableFilterBatch.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        oDataPromises.push(this.fetchOdata("ZPPE002LogSet", oFilter));
        oDataPromises.push(this.fetchOdata("MasterHelpSet", filter));

        var that = this;
        Promise.all(oDataPromises)
          .then(function (results) {
            var oDataLog = results[0].results;
            console.log(results);
            if (oDataLog.length > 0) {
              // oModel.setProperty("/Batch", oDataLog[0].Batch);
              oModel.setProperty("/Sloc", oDataLog[0].Location);
            } else {
              // oModel.setProperty("/Batch", "");
              oModel.setProperty("/Sloc", "");
            }

            var oDataMasterHelp = results[1].results;
            console.log(oDataMasterHelp);
            var merageData = oDataMasterHelp.concat(oDataLog);
            oModel.setProperty("/masterHelpList", oDataMasterHelp);
            var resultMap = {};
            merageData.forEach(function (item) {
              var key = `${item.MatGrp}-${item.ReasonCat}`;
              var filteredArray = oDataLog.find(
                (obj) => obj.ReasonMvt === item.ReasonMvt
              );
              var setObj = {
                Order: that._POId,
                TransType: "04",
                Material: that._PassDB.ProductCode,
                ItemNo: "",
                MRPController: that._PassDB.MRPController,
                DocDate: that._PassDB.RequirementDate,
                PostingDate: "",
                Plant: that._PassDB.Plant,
                Actual: "0.000",
                Qty: 0,
                ReqQty: that._PassDB.RequirementQty,
                Batch: "DAMAGE",
                Location: oModel.getProperty("/Sloc"),
                MatGrp: item.MatGrp,
                MatGrpDesc: item.MatGrpDesc,
                ReasonCat: item.ReasonCat,
                ReasonCatDesc: item.ReasonCatDesc,
                ReasonMvt: item.ReasonMvt,
                ReasonMvtDesc: item.ReasonMvtDesc,
                OrderItem: that._PassDB.OrderItem,
                Unit: that._PassDB.Unit,
                ReqQty: that._PassDB.RequirementQty,
                CreateBy: "",
                ChangeBy: "",
                GI: false,
                GI_CANCEL: false,
                CancelConfirm: false,
              };
              if (filteredArray) {
                setObj.GI = filteredArray.GI;
                setObj.GI_CANCEL = filteredArray.GI_CANCEL;
                setObj.CancelConfirm = filteredArray.CancelConfirm;
              }
              if (!resultMap[key]) {
                resultMap[key] = {
                  Batch: "DAMAGE",
                  Location: oModel.getProperty("/Sloc"),
                  MatGrp: item.MatGrp,
                  MatGrpDesc: item.MatGrpDesc,
                  ReasonCat: item.ReasonCat,
                  ReasonCatDesc: item.ReasonCatDesc,
                  ReasonMvt: [item.ReasonMvt],
                  ReasonMvtDesc: [item.ReasonMvtDesc],
                  DefectList: [setObj],
                };
              } else {
                var foundItem = resultMap[key].DefectList.find(function (oVal) {
                  return oVal["ReasonMvt"] === item.ReasonMvt;
                });
                if (foundItem) {
                  foundItem.Qty = parseFloat(item.Qty);
                  foundItem.Actual = parseFloat(item.Actual);
                  foundItem.ItemNo = item.ItemNo;
                  foundItem.ItemText = item.ItemText;
                  foundItem.CreateBy = item.CreateBy;
                  foundItem.ChangeBy = item.ChangeBy;
                  foundItem.PostingDate = item.PostingDate;
                } else {
                  resultMap[key].DefectList.push(setObj);
                }
              }
            });
            that.getTable.setBusy(false);
            var resultArray = Object.values(resultMap);
            console.log(resultArray);
            // if(resultArray[0].DefectList[0].Batch === undefined ){

            // }else
            oModel.setProperty("/ComponentList", resultArray);
          })
          .catch(function (error) {
            MessageBox.error(error);
            console.error(error);
            // Handle error if any of the OData requests fail
          });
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
      fetchOdata: function (EntityName, oFilter) {
        console.log(oFilter);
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
          msg = "ส่งรายการ Defect";
        } else if (oType === "Delete") {
          msg = "Delete";
        } else if (oType === "Cancel") {
          msg = "CancelGI";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {
              // oData.ItemSet.results.forEach((item) => {
              //   var message = {
              //     title: "รายการ: " + item.ItemNo,
              //     subtitle: "",
              //     type: MessageType.Success,
              //     message: msg + "สำเร็จ",
              //     description: "รายการ: " + item.ItemNo + " " + msg + "สำเร็จ",
              //   };

              //   msgList.push(message);
              // });
              var message = {
                // title: "รายการ: " + item.ItemNo,
                subtitle: "",
                type: MessageType.Success,
                message: msg + "สำเร็จ",
                description: msg + " สำเร็จ",
              };
              resolve(message);
            },
            error: (oError) => {
              new Message({
                message: "Error ",
                type: MessageType.Error,
                description: msg + " ไม่สำเร็จ",
              });
              console.log(oError);
              reject(Message);
            },
          });
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(
            new Filter("StorageLocation", FilterOperator.Contains, sValue),
            new Filter("Description", FilterOperator.Contains, sValue)
          );
          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },

      onValueHelpStorage: function (oEvent) {
        // this.setStroageLocate = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      onValueHelpBatchNo: function (oEvent) {
        // var batchDialogModel = this.oBatchDialog.getModel();
        var oModel = this.getView().getModel("Defect");
        // oModel.getProperty("/Sloc", this._POId);
        var oFilter = [
          new Filter(
            "StorageLocation",
            FilterOperator.Contains,
            oModel.getProperty("/Sloc")
          ),
        ];

        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      _onFilterConfirm: async function (oEvent, oDailogName) {
        var oModel = this.getView().getModel("Defect");
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        var getBatchObj = oSelectedItem[0].getObject();

        if (oDailogName == "Stroage") {
          oModel.setProperty("/Sloc", getBatchObj.StorageLocation);
        } else if (oDailogName == "Batch") {
          oModel.setProperty("/Batch", getBatchObj.Batch);
          oModel.setProperty("/Sloc", getBatchObj.StorageLocation);
          // oModel.refresh(true);
        }
      },
      FormatCostCenter: function (sVal) {
        if (sVal) {
          var result = sVal.replace(/^0+/, "");
          return result;
        }
      },
      _handleCancel: function (event) {
        this._refreshView();
      },
      _handleCancelGI: function (oEvent) {
        var oButton = oEvent.getSource();
        var oModel = this.getView().getModel("Defect");
        // oModel.setProperty("/messageNoti", []);
        // var getNotis = oModel.getProperty("/messageNoti");
        var oContext = oButton.getBindingContext("Defect");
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
                };
                console.log(cancelObj);

                that._oModel.create(
                  "/CancelDocumentSet",
                  {
                    ItemSet: [cancelObj],
                  },
                  {
                    success: function (data) {
                      console.log(data.ItemSet.results);
                      Object.entries(data.ItemSet.results).forEach(
                        ([key, val]) => {
                          var type, msg, description;
                          if (val["Return"].Type === "S") {
                            type = MessageType.Success;
                            msg = "Successfully canceled";
                            description = val["Return"].Message;
                            MessageBox.success(description);
                          } else if (val["Return"].Type === "E") {
                            type = MessageType.Warning;
                            msg = "Cancel failed.";
                            description = val["Return"].Message;

                            MessageBox.error(description);
                          } else {
                            type = MessageType.None;
                            msg = "";
                            description = "";
                            MessageBox.information(description);
                          }
                          // var message = {
                          //   title: "ProductCode: " + val.Material,
                          //   subtitle: "ProductCode: " + val.Material,
                          //   type: type,
                          //   message: msg,
                          //   description: description,
                          // };

                          // getNotis.push(message);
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
      _onTableUpate: function (event) {
        // var getPageTitle = this.getView().byId("ObjectPageSectionDamageP");
        // //reason
        // //actual
        // const count = event.getParameter("total");
        // getPageTitle.setTitle("Order Components(" + count + ")");
      },
      onGroupHeaderPress: function (oEvent) {
        console.log("press");
      },
      _handlePost: function (oEvent) {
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
      },
      _ConfirmPostDate: function (oEvent) {
        this.oBatchDialog.close();
        this._handleUpdateOdata("Post");
      },
      _onCancelPost: function (event) {
        this.oBatchDialog.close();
      },
      _handleUpdateOdata: async function (oType) {
        var oModel = this.getView().getModel("Defect");
        oModel.setProperty("/messageNoti", []);
        var getComponetList = oModel.getProperty("/ComponentList");
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var checkValidate = [];
        var getAllDefectList = [];
        // var BatchInput = this.getView().byId("BatchInput");
        var SlocInput = this.getView().byId("SlocInput");
        var PostDate = Fragment.byId(
          this.createId("PostingDateDialog"),
          "PostingDate"
        ).getDateValue();
        // if (BatchInput.getValue() === "") {
        //   BatchInput.setValueState("Error");
        //   BatchInput.setValueStateText("โปรดระบุ Batch No.");
        //   checkValidate.push(false);
        // } else {
        //   BatchInput.setValueState("None");
        //   checkValidate.push(true);
        // }
        if (SlocInput.getValue() === "") {
          SlocInput.setValueState("Error");
          SlocInput.setValueStateText("โปรดระบุ Storage Location.");
          checkValidate.push(false);
        } else {
          SlocInput.setValueState("None");
          checkValidate.push(true);
        }

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          getComponetList.forEach(function (oVal, index) {
            oVal.DefectList.forEach(function (oSecondVal, Secondindex) {
              oSecondVal.Batch = oModel.getProperty("/Batch");
              oSecondVal.Location = oModel.getProperty("/Sloc");
              getAllDefectList.push(oSecondVal);
            });
          });
          getAllDefectList.forEach(async function (oVal, index) {
            if (oVal.ItemNo === "") {
              oVal.ItemNo = that.generateRunningItemNo(getAllDefectList);
            }
            oVal.PostingDate = formatDateInput.DateFormat(PostDate);
            if (oVal.GI === true && parseFloat(oVal.Qty) == 0) {
              oVal.GI_CANCEL = true;
            }
            console.log(oVal);
            oVal.Qty = oVal.Qty.toString();
            oVal.Actual = oVal.Qty;
            // oVal.Actual = oVal.Actual.toString();
          });
          if (getAllDefectList.length > 0) {
            console.log(getAllDefectList);
            var result = await that.createOdata(
              "ZPPE002LogSet",
              {
                ItemSet: getAllDefectList,
              },
              oType
            );
            if (result.type == "Success") {
              MessageBox.success(result.description);
            } else {
              MessageBox.error(result.description);
            }

            this._refreshView();
          }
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
      visibleDrescription: function (sMvt) {
        if (sMvt === "1012" || sMvt === "2023") {
          return true;
        } else {
          return false;
        }
      },
      enableStep: function (sGI, GI_CANCEL, CancelConfirm) {
        if (sGI === true) {
          return false;
        } else {
          return true;
        }
      },
      calculateTotal: function (oVal) {
        var getListComponent = this.getDefectList(oVal);
        const totalSum = this.sumTotal(getListComponent);

        return totalSum;
      },
      calculateTotalType: function (oVal) {
        const totalSum = this.sumTotal(oVal);
        return totalSum;
      },
      sumTotal: function (oArray) {
        const totalSum = oArray.reduce((accumulator, currentValue) => {
          return accumulator + parseInt(currentValue.Qty);
        }, 0);
        return totalSum;
      },
      getDefectList: function (oArray) {
        var getAllDefectList = [];
        oArray.forEach(function (sVal, index) {
          sVal.DefectList.forEach(function (oSecondVal, Secondindex) {
            getAllDefectList.push(oSecondVal);
          });
        });
        return getAllDefectList;
      },
      onChange: function (oEvent) {
        var oModel = this.getView().getModel("Defect");
        var listComponent = oModel.getProperty("/ComponentList");
        var getReq = oModel.getProperty("/Defect/RequirementQty");
        var getListComponent = this.getDefectList(listComponent);
        var TotalSumDefect = this.sumTotal(getListComponent);
        if (TotalSumDefect > parseInt(getReq)) {
          MessageBox.error("จำนวน Defect ห้ามมากกว่า RequirementQty");
          console.log(this.findSum(TotalSumDefect, parseInt(getReq)));
          oEvent
            .getSource()
            .setValue(this.findSum(TotalSumDefect, parseInt(getReq)));
        }

        oModel.refresh(true);
      },
      findSum: function (sValu, sSum) {
        var Val = sValu || 0;

        // Calculate b
        var Second = sSum - Val;

        return Math.abs(Second);
      },
      highlightFormatter: function (sGI, GI_CANCEL, CancelConfirm) {
        if (sGI == true) {
          if (GI_CANCEL == false && CancelConfirm == false) {
            return sap.ui.core.MessageType.Success;
          } else if (GI_CANCEL == true && CancelConfirm == false) {
            return sap.ui.core.MessageType.Warning;
          } else if (GI_CANCEL == true && CancelConfirm == true) {
            return sap.ui.core.MessageType.Warning;
          }
        } else {
          return sap.ui.core.MessageType.Warning;
        }
      },
      statusFormatter: function (sGI, GI_CANCEL, CancelConfirm) {
        if (sGI == true) {
          if (GI_CANCEL == false && CancelConfirm == false) {
            return "Approve";
          } else if (GI_CANCEL == true && CancelConfirm == false) {
            return "Pending Cancel";
          } else if (GI_CANCEL == true && CancelConfirm == true) {
            return "Cancel";
          }
        } else {
          return "Pending";
        }
      },
      currencyFormatter: function (sVal) {
        var result = Math.round(sVal);
        if (isNaN(result)) {
          result = 0;
        }
        return result;
      },
      _onEditList: function () {
        // stepInputID.getItems()[0].getContent()[0].getItems()[1].set

        const checkFalse = [];
        Object.entries(this.arrCheckBox).forEach(([key, value]) => {
          var getCheckBox = this.getView().byId(value.checkBoxID);
          var getButtonDrillDown = this.getView().byId(value.ButtonID);
          checkFalse.push(getCheckBox.getSelected());
          if (getCheckBox.getSelected() == true) {
            if (value.name == "PSP") {
              this.drillStatePSP = false;
            } else if (value.name == "Supplier") {
              this.drillStateSupplier = false;
            }
            getCheckBox.setEditable(false);
            getButtonDrillDown.firePress();

            var stepInputList = this.getView().byId(value.listID).getItems();
            Object.entries(stepInputList).forEach(([keyList, valueList]) => {
              var stepInput = valueList.getContent()[0].getItems()[1];
              stepInput.setEditable(true);
            });
          } else {
            if (value.name == "PSP") {
              this.drillStatePSP = true;
            } else if (value.name == "Supplier") {
              this.drillStateSupplier = true;
            }
            getCheckBox.setEditable(true);
            getButtonDrillDown.firePress();
          }
        });
        var checker = (checkFalse) => checkFalse.every((val) => val === false);
        if (checker(checkFalse) !== true) {
          this.objPage.setShowFooter(true);
        }
      },

      _onSavePress: function () {
        this.objPage.setShowFooter(false);
        Object.entries(this.arrCheckBox).forEach(([key, value]) => {
          var getCheckBox = this.getView().byId(value.checkBoxID);
          getCheckBox.setEditable(true);
          var stepInputList = this.getView().byId(value.listID).getItems();
          Object.entries(stepInputList).forEach(([keyList, valueList]) => {
            var stepInput = valueList.getContent()[0].getItems()[1];
            stepInput.setEditable(false);
          });
        });
      },
      _onCancelPress: function () {
        this.objPage.setShowFooter(false);
        Object.entries(this.arrCheckBox).forEach(([key, value]) => {
          var getCheckBox = this.getView().byId(value.checkBoxID);
          getCheckBox.setEditable(true);
          var stepInputList = this.getView().byId(value.listID).getItems();
          Object.entries(stepInputList).forEach(([keyList, valueList]) => {
            var stepInput = valueList.getContent()[0].getItems()[1];
            stepInput.setEditable(false);
          });
        });
      },
      _onDrillDown: function (oEvent, oType) {
        var iCon, ListNode, setVisible;

        if (oType == "PSP") {
          ListNode = this.getView().byId("_IDGenListDefectPSP");
          this.drillStatePSP = this.drillStatePSP ? false : true;
          if (this.drillStatePSP == true) {
            iCon = "sap-icon://slim-arrow-down";
          } else {
            iCon = "sap-icon://slim-arrow-right";
          }
          oEvent.getSource().setIcon(iCon);
          ListNode.setVisible(this.drillStatePSP);
        } else if (oType == "Supplier") {
          ListNode = this.getView().byId("_IDGenListDefectSupplier");
          this.drillStateSupplier = this.drillStateSupplier ? false : true;
          if (this.drillStateSupplier == true) {
            iCon = "sap-icon://slim-arrow-down";
          } else {
            iCon = "sap-icon://slim-arrow-right";
          }
          oEvent.getSource().setIcon(iCon);
          ListNode.setVisible(this.drillStateSupplier);
        }
      },
      FormatterDefect: function (value) {
        var data = value;
        var sum = 0;
        if (data !== null) {
          sum = value.reduce(function (acc, obj) {
            return acc + obj.DefectCount;
          }, 0);
        }
        return sum;
        // return sum;
      },
    });
  }
);
