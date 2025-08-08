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
    "zppe0021/baseController/formatValue",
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
    formatDateInput,
    customFormat
  ) {
    "use strict";

    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);

    return BaseController.extend("zppe0021.controller.DamageP.DamagePDefect", {
      formatter: customFormat,
      onInit() {
        // this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this.getView().setModel(this._oModel);
        var oModel = new JSONModel({
          PO: "",
          Defect: "",
          // Batch: "",
          Sloc: "",
          Batch: "DAMAGE",
          ODataDamageList: [],
          ComponentList: [],
          ComponentTemp: [],
          masterHelpList: [],
          StorageListGR: [],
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
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._PassDB = oLocalStorage.get("ObjModel");
        this._TempModel = oLocalStorage.get("TempModel").Damage;
        this._POModel = oLocalStorage.get("ListPOModel");
        this._checkBom = parseFloat(this._PassDB.RequirementQty) > 0 ? true : false;
        // this._refreshView();
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.setDefaultBatch = "DAMAGE";
        if (this._PassDB.BatchFlag === false) {
          this.setDefaultBatch = ""
        }

        this._reFetchOrder();
      },
      _reFetchOrder: async function () {
        var oModel = this.getView().getModel("Defect");
        oModel.setProperty("/PO", this._ListPO);
        var setFilter = [
          new Filter("Plant", "EQ", this._PlantId),
          new Filter("ProductionOrder", "EQ", this._POId),
        ];
        oModel.setProperty("/Batch", this.setDefaultBatch);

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
                var OriginObject = getData.find(item => item.ProductionOrder === that._POId);

                if (OriginObject) {

                  oModel.setProperty("/PO", OriginObject);
                }

              }
              that._refreshView();

            }.bind(this)
          )
          .catch(function (oError) {

            that._refreshView();

          });




      },
      _refreshView: function () {
        this.getTable = this.getView().byId("listId");
        this.getTable.setBusy(true);
        var oModel = this.getView().getModel("Defect");
        // oModel.setProperty("/PO", this._POModel);
        oModel.setProperty("/Defect", this._PassDB);
        console.log(this._PassDB)
        oModel.setProperty("/ComponentTemp", this._TempModel.filter(obj => obj.Order === this._POId && obj.Material === this._PCId));
        var componentTemp = oModel.getProperty("/ComponentTemp");
        var oDataPromises = [];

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
        //   
        // });
        // this.fetchOdata("MasterHelpSet", []).then(function (results) {
        //   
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

              oModel.setProperty("/StorageListGR", oDataCopie);
              var TableFilterStroage = Fragment.byId(
                this.createId("filterStroage"),
                "StorageLocationDialogGR"
              );
              TableFilterStroage.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);

          });

        getBatchHelpList
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              oModel.setProperty("/BatchHelpList", oDataCopie);
              var TableFilterBatch = Fragment.byId(
                this.createId("filterBatch"),
                "BatchNoDialog"
              );
              // var filterBatch = oDataCopie.find(function (obj) {
              //   return obj.Batch === defaultBatch.Batch;
              // });
              // 
              // defaultBatch.Location = filterBatch.StorageLocation;
              // // 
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
            var setTemp = true;
            var oDataLog = [];


            if (results[0].results.length > 0) {

              oModel.setProperty("/ODataDamageList", results[0].results);
              oDataLog = results[0].results;
              setTemp = false;
              // oModel.setProperty("/Batch", oDataLog[0].Batch);
              oModel.setProperty("/Sloc", oDataLog[0].Location);
            } else {
              if (componentTemp.length > 0) {
                setTemp = false;
                oDataLog = componentTemp;

                oModel.setProperty("/Sloc", oDataLog[0].Location);
              } else {
                oModel.setProperty("/Sloc", "");
              }

              // oModel.setProperty("/Batch", "");
            }

            var oDataMasterHelp = results[1].results;
            console.log(oDataMasterHelp)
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
                DocDate: that._PassDB.RequirementDate.replace(/-/g, ""),
                PostingDate: "",
                Plant: that._PassDB.Plant,
                Actual: "0.000",
                Qty: 0,
                Batch: that.setDefaultBatch,
                Location: oModel.getProperty("/Sloc"),
                MatGrp: item.MatGrp,
                MatGrpDesc: item.MatGrpDesc,
                ReasonCat: item.ReasonCat,
                ReasonCatDesc: item.ReasonCatDesc,
                ReasonMvt: item.ReasonMvt,
                ReasonMvtDesc: item.ReasonMvtDesc,
                OrderItem: that._PassDB.OrderItem,
                Unit: that._PassDB.Unit,
                BOM: that._checkBom,
                CreateBy: "",
                ChangeBy: "",
                ItemText: "",
                GI: false,
                GI_CANCEL: false,
                CancelConfirm: false,
                temp: true,
              };
              // if (filteredArray) {
              //   filteredArray.MatGrp = item.MatGrp;
              //   filteredArray.MatGrpDesc = item.MatGrpDesc;
              //   filteredArray.ReasonCat = item.ReasonCat;
              //   filteredArray.ReasonCatDesc = item.ReasonCatDesc;
              //   filteredArray.ReasonMvt = item.ReasonMvt;
              //   filteredArray.ReasonMvtDesc = item.ReasonMvtDesc;
              //   setObj.GI = filteredArray.GI;
              //   setObj.GI_CANCEL = filteredArray.GI_CANCEL;
              //   setObj.CancelConfirm = filteredArray.CancelConfirm;
              // }
              if (!resultMap[key]) {
                if (setTemp === true) {
                  resultMap[key] = {
                    Batch: that.setDefaultBatch,
                    Location: oModel.getProperty("/Sloc"),
                    MatGrp: item.MatGrp,
                    MatGrpDesc: item.MatGrpDesc,
                    ReasonCat: item.ReasonCat,
                    ReasonCatDesc: item.ReasonCatDesc,
                    ReasonMvt: [item.ReasonMvt],
                    ReasonMvtDesc: [item.ReasonMvtDesc],
                    DefectList: [setObj],
                  };
                } else if (setTemp === false) {
                  var gateItembyReasonCat = oDataLog.filter(function (oVal) {
                    return oVal["ReasonCat"] === item.ReasonCat;
                  });
                  // var foundItemArr = filteredArray;
                  // 
                  resultMap[key] = {
                    Batch: that.setDefaultBatch,
                    Location: oModel.getProperty("/Sloc"),
                    MatGrp: item.MatGrp,
                    MatGrpDesc: item.MatGrpDesc,
                    ReasonCat: item.ReasonCat,
                    ReasonCatDesc: item.ReasonCatDesc,
                    ReasonMvt: [item.ReasonMvt],
                    ReasonMvtDesc: [item.ReasonMvtDesc],
                    DefectList: gateItembyReasonCat,
                  };
                }

              } else {
                // var foundItem = resultMap[key].DefectList.find(function (oVal) {
                //   return oVal["ReasonMvt"] === item.ReasonMvt;
                // });
                // 
                if (setTemp === true) {
                  resultMap[key].DefectList.push(setObj);

                  // resultMap[key].DefectList = resultMap[key].DefectList;
                  // resultMap[key].DefectList.push(item);
                  // foundItem.Qty = parseFloat(item.Qty);
                  // foundItem.Actual = parseFloat(item.Actual);
                  // foundItem.ItemNo = item.ItemNo;
                  // foundItem.ItemText = item.ItemText;
                  // foundItem.CreateBy = item.CreateBy;
                  // foundItem.ChangeBy = item.ChangeBy;
                  // foundItem.PostingDate = item.PostingDate;
                  // foundItem.temp = setTemp;
                } else if (setTemp === false) {
                }
              }
            });
            that.getTable.setBusy(false);
            var resultArray = Object.values(resultMap);

            resultArray.forEach((object, index) => {
              object["DefectList"].forEach((DefectList, index2) => {

                if (setTemp === true) {

                } else if (setTemp === false) {
                  // var itemNo = parseInt(DefectList.ItemNo, 10);
                  // DefectList.ItemNo = generateRunningItemNo(object["DefectList"]);
                  // if (!isNaN(itemNo) && itemNo > highestItemNo) {
                  //   obj.ItemNo = itemNo;
                  //   // highestItemNo = ;
                  // }
                }
              })
            })


            if (results[0].results.length > 0) {

            } else {

              if (componentTemp.length > 0) {

              } else {

                resultArray.forEach((object, index) => {
                  object["DefectList"].forEach((DefectList, index2) => {
                    that._TempModel.push(DefectList)
                  })
                })

                that._UpdateTemp(that._TempModel);
              }

            }
            // }else
            // 

            console.log(resultArray)
            oModel.setProperty("/ComponentList", resultArray);
          })
          .catch(function (error) {
            MessageBox.error(error);
            console.error(error);
            // Handle error if any of the OData requests fail
          });
      },
      _UpdateTemp: function (sTenp) {
        var tempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel");

        jQuery.sap.storage(jQuery.sap.storage.Type.local).put("TempModel", {
          GI: tempModel.GI,
          GR: tempModel.GR,
          GRUsed: tempModel.GRUsed,
          Flushing: tempModel.Flushing,
          TimeCon: tempModel.TimeCon,
          Damage: sTenp,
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

        oVal["ItemSet"].forEach(function (sObj, index) {
          if (sObj.duplicate === true) {

          }
          delete sObj.temp;
          delete sObj.duplicate;

        })
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {

              oData.ItemSet.results.forEach((item) => {
                var message = {
                  title: msg + " สำเร็จ",
                  subtitle: "",
                  type: MessageType.Success,
                  message: msg + " สำเร็จ",
                  description: msg + " สำเร็จ",
                  key: item.Order + item.ReasonCat + item.ReasonMvt
                };
                msgList.push(message);
              });
              // var message = {
              //   subtitle: "",
              //   type: MessageType.Success,
              //   message: msg + "สำเร็จ",
              //   description: msg + " สำเร็จ",
              // };
              resolve(msgList);
            },
            error: (oError) => {
              new Message({
                message: "Error ",
                type: MessageType.Error,
                description: msg + " ไม่สำเร็จ",
              });

              reject(Message);
            },
          });
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        var MaterialFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(new Filter("Description", FilterOperator.Contains, sValue))
          oFilter.push(new Filter("StorageLocation", FilterOperator.Contains, sValue));
          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
        }
        MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(MaterialFilter, true);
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

      _handleCancel: function (event) {
        this._reFetchOrder();
      },
      _handleDeleteDup: function (oEvent) {
        var oButton = oEvent.getSource();
        var oModel = this.getView().getModel("Defect");
        var oContext = oButton.getBindingContext("Defect");
        var oData = oContext.getObject();
        var getLists = oModel.getProperty("/ComponentList");
        const getIndex = oContext.sPath.match(/\d+/g).map(Number);
        if (oData.duplicate === true) {
          getLists[getIndex[0]].DefectList.splice(getIndex[1], 1);
          oModel.setProperty("/ComponentList", getLists);
          oModel.refresh(true);
        }

      },
      _handleNewItem: function (oEvent) {
        var oButton = oEvent.getSource();
        var oModel = this.getView().getModel("Defect");
        var oContext = oButton.getBindingContext("Defect");
        var oData = oContext.getObject();
        var getLists = oModel.getProperty("/ComponentList");
        const getIndex = oContext.sPath.match(/\d+/g).map(Number);
        var getListsItemNo = oModel.getProperty("/ODataDamageList");
        var setNewDB = {
          Actual: 2,
          BOM: oData.BOM,
          Batch: "",
          CancelConfirm: false,
          ChangeBy: oData.ChangeBy,
          CreateBy: oData.CreateBy,
          DocDate: oData.DocDate,
          GI: false,
          GI_CANCEL: false,
          ItemNo: this.generateRunningItemNo(getListsItemNo),
          ItemText: oData.ItemText,
          Location: oData.Location,
          MRPController: oData.MRPController,
          MatGrp: oData.MatGrp,
          MatGrpDesc: oData.MatGrpDesc,
          Material: oData.Material,
          Order: oData.Order,
          OrderItem: oData.OrderItem,
          Plant: oData.Plant,
          PostingDate: oData.PostingDate,
          Qty: oData.Qty,
          ReasonCat: oData.ReasonCat,
          ReasonCatDesc: oData.ReasonCatDesc,
          ReasonMvt: oData.ReasonMvt,
          ReasonMvtDesc: oData.ReasonMvtDesc,
          TransType: oData.TransType,
          Unit: oData.Unit,
          temp: true,
          duplicate: true,
        }
        getLists[getIndex[0]].DefectList.push(setNewDB);


        // .push(oContext)
        // 
        // 
        // +getIndex[0]+"/DefectList
        // getLists.push(oContext);
        oModel.setProperty("/ComponentList", getLists);
        oModel.refresh(true);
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
                      that._reFetchOrder();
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
      getBatchStatus: async function (sItemNo, sType) {
        const oFilter = [

          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "04"),
          new Filter("Material", "EQ", this._PCId),

        ];
        if (sType === true) {

        } else {
          // oFilter.push( new Filter("ScreenType", "EQ", sScreenType));
          oFilter.push(new Filter("ItemNo", "EQ", sItemNo));
        }

        try {
          const getItemBatch = await this.fetchOdata("ZPPE002LogSet", oFilter);
          return getItemBatch;
        } catch (err) {
          console.error('Error:', err);
          return { results: [] }; // Return an empty array if there's an error
        }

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
        var PostDB = [];
        let getObject, BatchStatus;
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
          const results = await Promise.all(getAllDefectList.map(async (oVal) => {
            if (oVal.ItemNo === "") {
              oVal.ItemNo = that.generateRunningItemNo(getAllDefectList);
            }

            if (oVal.DocDate === "") {
              oVal.DocDate = that._PassDB.RequirementDate.replace(/-/g, "");
            }

            oVal.PostingDate = formatDateInput.DateFormat(PostDate);

            const BatchStatus = await that.getBatchStatus(oVal.ItemNo, false);
            const getObject = BatchStatus.results.length > 0 ? BatchStatus.results[0] : oVal;

            if (getObject.GI === true || getObject.GI_CANCEL === true) {
              return null;
            }

            oVal.Qty = oVal.Qty.toString();
            oVal.Actual = oVal.Qty;

            if (oVal.NotPost === true && oVal.NotPostApp === true) {
              console.log(oVal);
              return null;
            }

            return oVal;
          }));

          PostDB = results.filter(o => o !== null);

          // getAllDefectList.forEach(async function (oVal, index) {
          //   if (oVal.ItemNo === "") {
          //     oVal.ItemNo = that.generateRunningItemNo(getAllDefectList);
          //   }
          //   if(oVal.DocDate === ""){
          //     oVal.DocDate = that._PassDB.RequirementDate.replace(/-/g, "")
          //   }
          //   oVal.PostingDate = formatDateInput.DateFormat(PostDate);


          //   if (oVal.GI === true || oVal.GI_CANCEL === true ) {
          //   }else{

          //     oVal.Qty = oVal.Qty.toString();
          //     oVal.Actual = oVal.Qty;
          //     if(oVal.duplicate === true){

          //     }
          //     if(oVal.NotPost === true && oVal.NotPostApp === true){
          //       console.log(oVal)
          //     }else{
          //       PostDB.push(oVal)

          //     }

          //   }

          // });


          if (PostDB.length > 0) {
            console.log(PostDB)
            var result = await that.createOdata(
              "ZPPE002LogSet",
              {
                ItemSet: PostDB,
              },
              oType
            );
            result.forEach((msg, index) => {
              var tempModel = that._TempModel;


              var foudObject = tempModel.findIndex(obj => (obj.Order + obj.ReasonCat + obj.ReasonMvt) === msg.key)


              if (foudObject !== -1) {
                tempModel.splice(foudObject, 1);
                that._UpdateTemp(tempModel);
              }

              if (PostDB.length === index + 1) {
                if (result[0].type == "Success") {
                  MessageBox.success(result[0].description);
                } else {
                  MessageBox.error(result[0].description);
                }
                that._reFetchOrder();
              }
            });


          }
        }
      },
      visibleCancel: function (sNew, sGI, GI_CANCEL, CancelConfirm, sNotPost, sNotPostApp) {
        if (sNew === true) {
          return false;
        } else {
          if (sGI === true) {
            if (GI_CANCEL === false && CancelConfirm === false) {
              return true;
            } else if (GI_CANCEL === true && CancelConfirm === false) {
              return false;
            } else if (GI_CANCEL === true && CancelConfirm === true) {
              return false;
            }
          } else {
            if (sNotPost === true && sNotPostApp === true) {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return true;
              } else if (GI_CANCEL === true && CancelConfirm === false) {
                return false;
              } else if (GI_CANCEL === true && CancelConfirm === true) {
                return false;
              }
            } else {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return true;
              } else if (GI_CANCEL === true && CancelConfirm === false) {
                return false;
              } else if (GI_CANCEL === true && CancelConfirm === true) {
                return false;
              }
            }
            // if(sNotPost === true && sNotPostApp === false){
            //   return false;
            // }else{
            //   if (GI_CANCEL === false && CancelConfirm === false) {
            //     return true;
            //   } else if (GI_CANCEL === true && CancelConfirm === false) {
            //     return false;
            //   } else if (GI_CANCEL === true && CancelConfirm === true) {
            //     return false;
            //   }
            // }
          }
        }

      },
      visibleEditCancel: function (sNew, sGI, GI_CANCEL, CancelConfirm, sNotPost, sNotPostApp) {
        if (sNew === true) {
          return false;
        } else {
          console.log(sGI)
          if (sGI === true) {
            if (GI_CANCEL === false && CancelConfirm === false) {
              return false;
            } else if (GI_CANCEL === true && CancelConfirm === false) {
              return false;
            } else if (GI_CANCEL === true && CancelConfirm === true) {
              return true;
            }
          } else {
            if (sNotPost === true && sNotPostApp === true) {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return false;
              } else if (GI_CANCEL === true && CancelConfirm === false) {
                return false;
              } else if (GI_CANCEL === true && CancelConfirm === true) {
                return true;
              }
            } else {
              return true;
            }
            // if(sNotPost === true && sNotPostApp === false){
            //   if(GI_CANCEL === false && CancelConfirm === false ){
            //     return false;
            //   }else{
            //     return true;

            //   }
            // }else{
            //   if (GI_CANCEL === false && CancelConfirm === false) {
            //     return false;
            //   } else if (GI_CANCEL === true && CancelConfirm === false) {
            //     return false;
            //   } else if (GI_CANCEL === true && CancelConfirm === true) {
            //     return true;
            //   }
            // }

          }
        }

      },
      visibleDrescription: function (sMvt) {
        if (sMvt === "1012" || sMvt === "2023") {
          return true;
        } else {
          return false;
        }
      },
      getReasonDes: function (sMvt, sCat, sGap) {

        var oModel = this.getView().getModel("Defect");
        var getDes = oModel.getProperty("/masterHelpList");
        var filtererDes = getDes.find(
          (product) => product.MatGrp === sGap && product.ReasonCat === sCat && product.ReasonMvt === sMvt
        );
        if (filtererDes) {
          return filtererDes.ReasonMvtDesc;

        }
        // ReasonCat
        // if (sMvt === "1012" || sMvt === "2023") {
        //   return true;
        // } else {
        //   return false;
        // }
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
          if (currentValue.GI_CANCEL === true && currentValue.CancelConfirm === true) {
            return parseInt(accumulator) + 0;
          } else {
            return parseInt(accumulator) + parseInt(currentValue.Qty);

          }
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
      onLiveChange: function (oEvent) {
        var input = oEvent.getSource();

        input.setValue(input.getValue().toUpperCase());
      },
      onChange: function (oEvent) {
        var oModel = this.getView().getModel("Defect");
        var listComponent = oModel.getProperty("/ComponentList");
        var oCell = oEvent.getSource().getBindingContext("Defect");

        var getObj = oCell.getObject();

        // var getObj = oModel.getProperty("/Defect");
        var getReq = getObj.RequirementQty;
        var getListComponent = this.getDefectList(listComponent);
        var TotalSumDefect = this.sumTotal(getListComponent);
        // if()
        if (getObj.GI === false && getObj.GI_CANCEL === true) {
          oModel.setProperty(oCell.sPath + "/GI_CANCEL", false);
          oModel.setProperty(oCell.sPath + "/CancelConfirm", false);
        }

        // 
        if (parseInt(getReq) > 0) {
          if (TotalSumDefect > parseInt(getReq)) {
            MessageBox.error("จำนวน Defect ห้ามมากกว่า RequirementQty");
            // 
            // oEvent
            //   .getSource()
            //   .setValue(this.findSum(TotalSumDefect, parseInt(getReq)));
          }
        }


        oModel.refresh(true);
      },
      findSum: function (sValu, sSum) {
        var Val = sValu || 0;

        // Calculate b
        var Second = sSum - Val;

        return Math.abs(Second);
      },
      enableStep: function (sGI, GI_CANCEL, CancelConfirm, sNotPost, sNotPostApp) {
        if (sGI === true) {
          return false;
        } else {
          if (sNotPost === true && sNotPostApp === true) {
            return false;
          } else {
            if (GI_CANCEL === true) {
              return false;

            } else {
              return true;
            }
          }
        }
      },
      highlightFormatter: function (sTemp, sGI, GI_CANCEL, CancelConfirm, sNotPost, sNotPostApp) {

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
            if (sNotPost === true && sNotPostApp === true) {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return sap.ui.core.MessageType.Success;
              } else if (GI_CANCEL === true && CancelConfirm === false) {
                return sap.ui.core.MessageType.Warning;
              } else if (GI_CANCEL === true && CancelConfirm === true) {
                return sap.ui.core.MessageType.Error;
              }
              // return sap.ui.core.MessageType.Warning;

            } else {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return sap.ui.core.MessageType.Warning;
              } else {
                return sap.ui.core.MessageType.Error;
              }
              // return sap.ui.core.MessageType.Success;
            }
            // if (GI_CANCEL === false && CancelConfirm === false) {
            //   if (sNotPost === true && sNotPostApp === false) {

            //     return sap.ui.core.MessageType.Warning;

            //   } else {

            //     return sap.ui.core.MessageType.Success;
            //   }
            // } else {
            //   if (sNotPost === true && sNotPostApp === false) {
            //     return sap.ui.core.MessageType.Error;

            //   } else {
            //     if (GI_CANCEL === true && CancelConfirm === false) {
            //       return sap.ui.core.MessageType.Warning;
            //     } else if (GI_CANCEL === true && CancelConfirm === true) {
            //       return sap.ui.core.MessageType.Error;
            //     }
            //     // return sap.ui.core.MessageType.Success;
            //   }
            // }
          }
        }

      },
      statusFormatter: function (sTemp, sGI, GI_CANCEL, CancelConfirm, sNotPost, sNotPostApp) {
        if (sTemp === true) {
          return "New";
        } else {
          if (sGI === true) {
            if (GI_CANCEL === false && CancelConfirm === false) {
              return "Approve";
            } else if (GI_CANCEL === true && CancelConfirm === false) {
              return "Pending Cancel";
            } else if (GI_CANCEL === true && CancelConfirm === true) {
              return "Cancel";
            }
          } else {
            if (sNotPost === true && sNotPostApp === true) {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return "Approve";
              } else if (GI_CANCEL === true && CancelConfirm === false) {
                return "Pending Cancel";
              } else if (GI_CANCEL === true && CancelConfirm === true) {
                return "Cancel";
              }
              // return sap.ui.core.MessageType.Warning;

            } else {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return "Pending";
              } else {
                return "Reject";
              }
              // return sap.ui.core.MessageType.Success;
            }
            // if (GI_CANCEL === false  && CancelConfirm === false) {
            //   if (sNotPost === true && sNotPostApp === false) {
            //     return "Pending";
            //   }else if (sNotPost === true && sNotPostApp === true) {
            //     return "Approved";
            //   }  else {
            //     return "Pending"
            //   }
            //   // return "Pending";
            // } else {
            //   if (sNotPost === true && sNotPostApp === true) {
            //     if (GI_CANCEL === true && CancelConfirm === false) {
            //       return "Pending Cancel";
            //     } else if (GI_CANCEL === true && CancelConfirm === true) {
            //       return "Cancel";
            //     }
            //   } else {
            //     return "Reject";


            //   }
            // }
          }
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
