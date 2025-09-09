CREATE TABLE `Role` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `roleName` varchar(100) NOT NULL,
  `status` varchar(50),
  `description` text
);

CREATE TABLE `Users` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `fullName` varchar(255) NOT NULL,
  `gender` boolean,
  `dateOfBirth` date,
  `phone` varchar(20),
  `email` varchar(100) UNIQUE,
  `address` varchar(255),
  `avatar` varchar(255),
  `username` varchar(100) UNIQUE,
  `password` varchar(255),
  `accountType` varchar(50),
  `status` varchar(50),
  `description` text,
  `roleId` int
);

CREATE TABLE `PatientProfile` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `fullName` varchar(255),
  `dateOfBirth` date,
  `gender` boolean,
  `occupation` varchar(100),
  `identityNumber` varchar(50),
  `phoneNumber` varchar(20),
  `email` varchar(100),
  `ethnicity` varchar(100),
  `insuranceNumber` varchar(50),
  `address` varchar(255),
  `userId` int
);

CREATE TABLE `ArticleTopic` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255),
  `slug` varchar(255),
  `description` text,
  `image` varchar(255),
  `isactive` boolean
);

CREATE TABLE `Article` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `title` varchar(255),
  `slug` varchar(255),
  `summary` text,
  `content` text,
  `thumbnail` varchar(255),
  `tags` varchar(255),
  `category` varchar(100),
  `isPublished` boolean,
  `publishedAt` datetime,
  `topicId` int,
  `authorId` int
);

CREATE TABLE `MedicalExamination` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `scheduledDate` datetime,
  `scheduledTimeSlot` int,
  `consultationType` varchar(100),
  `queueNumber` int,
  `reasonForVisit` text,
  `pastMedicalHistory` text,
  `vitalSigns` text,
  `diagnosis` text,
  `conclusion` text,
  `giaKhamSuDungBHYT` boolean,
  `price` decimal(12,2),
  `paymentStatus` varchar(50),
  `paymentMethod` varchar(50),
  `depositType` varchar(50),
  `paymentDeadline` datetime,
  `status` varchar(50),
  `cancelledBy` varchar(100),
  `remainingPaymentDeadline` datetime,
  `cancelReason` text,
  `isFollowUp` boolean,
  `followUpFor` int,
  `followUpNote` text,
  `nextFollowUpDate` date,
  `patientId` int,
  `doctorId` int,
  `specialtyId` int,
  `patientProfileId` int
);

CREATE TABLE `Prescription` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `medicalExaminationId` int,
  `status` varchar(50),
  `dispensedAt` datetime,
  `doctorId` int,
  `dispensedBy` int,
  `totalPrice` decimal(12,2),
  `paymentStatus` varchar(50),
  `paymentMethod` varchar(50),
  `insurancepaidAmount` decimal(12,2),
  `patientpaidAmount` decimal(12,2)
);

CREATE TABLE `PrescriptionItem` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `prescriptionId` int,
  `medicationId` int,
  `dosage` varchar(100),
  `frequency` varchar(100),
  `duration` varchar(100),
  `quantity` int,
  `unit` varchar(50),
  `instructions` text,
  `price` decimal(12,2),
  `subTotal` decimal(12,2),
  `dispensedQuantity` int,
  `status` varchar(50),
  `attribute` varchar(50),
  `batchNumber` varchar(50),
  `expiryDate` date
);

CREATE TABLE `Medication` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255),
  `ingredient` varchar(255),
  `description` text,
  `unit` varchar(50),
  `usage` text,
  `purchasePrice` decimal(12,2),
  `salePrice` decimal(12,2),
  `stock` int,
  `stockAlertQuantity` int,
  `status` varchar(50),
  `expiryDate` date,
  `batchNumber` varchar(50),
  `location` varchar(100)
);

CREATE TABLE `Payment` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `medicalExaminationId` int,
  `userId` int,
  `txnRef` varchar(100),
  `method` varchar(50),
  `amount` decimal(12,2),
  `status` varchar(50),
  `payDate` datetime,
  `gatewayResponse` text
);

CREATE TABLE `LabTestCategory` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `group` varchar(100),
  `name` varchar(255),
  `unit` varchar(50),
  `referenceRange` varchar(100),
  `price` decimal(12,2)
);

CREATE TABLE `LaboratoryTestRecord` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `sequenceNumber` varchar(50),
  `orderDate` date,
  `sampleCollectionDate` date,
  `resultDate` date,
  `status` varchar(50),
  `paymentStatus` varchar(50),
  `medicalExaminationId` int
);

CREATE TABLE `LaboratoryTestItem` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `recordId` int,
  `categoryId` int,
  `result` text,
  `note` text,
  `resultEntryDate` date
);

CREATE TABLE `ImagingDiagnosticCategory` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255),
  `modality` varchar(100),
  `bodyPart` varchar(100),
  `price` decimal(12,2)
);

CREATE TABLE `ImagingDiagnosticForm` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `imagingOrderList` text,
  `orderDate` date,
  `paymentStatus` varchar(50),
  `medicalExaminationId` int
);

CREATE TABLE `ImagingTestItem` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `formId` int,
  `categoryId` int,
  `images` varchar(255),
  `result` text,
  `conclusion` text,
  `clinicalDiagnosis` text
);

CREATE TABLE `Facility` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255),
  `type` varchar(100),
  `location` varchar(255),
  `description` text,
  `status` varchar(50)
);

CREATE TABLE `MedicalEquipment` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255),
  `equipmentCode` varchar(100) UNIQUE,
  `type` varchar(100),
  `description` text,
  `status` varchar(50),
  `purchaseDate` date,
  `warrantyExpiry` date,
  `lastMaintenance` date,
  `facilityId` int
);

CREATE TABLE `Shift` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(100)
);

CREATE TABLE `TimeSlot` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `timeRange` varchar(50),
  `start` time,
  `end` time,
  `shiftId` int
);

CREATE TABLE `WorkSchedule` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `userId` int,
  `date` date
);

CREATE TABLE `WorkSlot` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `scheduleId` int,
  `timeSlotId` int,
  `status` varchar(50),
  `examinationType` varchar(100)
);

CREATE TABLE `Position` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(100),
  `description` text,
  `status` varchar(50),
  `attribute` varchar(50)
);

CREATE TABLE `PriceList` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `examinationType` varchar(100),
  `price` decimal(12,2),
  `description` text,
  `effectiveDate` date,
  `active` boolean
);

CREATE TABLE `MedicalSpecialty` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255),
  `image` varchar(255),
  `description` text,
  `status` varchar(50)
);

CREATE TABLE `ChatMessage` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `role` varchar(100),
  `content` text,
  `file_url` varchar(255),
  `message_type` varchar(50),
  `timestamp` datetime,
  `userId` int
);

ALTER TABLE `Users` ADD CONSTRAINT `fk_users_role` FOREIGN KEY (`roleId`) REFERENCES `Role` (`id`);

ALTER TABLE `PatientProfile` ADD CONSTRAINT `fk_patientprofile_user` FOREIGN KEY (`userId`) REFERENCES `Users` (`id`);

ALTER TABLE `Article` ADD CONSTRAINT `fk_article_topic` FOREIGN KEY (`topicId`) REFERENCES `ArticleTopic` (`id`);

ALTER TABLE `Article` ADD CONSTRAINT `fk_article_author` FOREIGN KEY (`authorId`) REFERENCES `Users` (`id`);

ALTER TABLE `MedicalExamination` ADD CONSTRAINT `fk_exam_patient` FOREIGN KEY (`patientId`) REFERENCES `Users` (`id`);

ALTER TABLE `MedicalExamination` ADD CONSTRAINT `fk_exam_doctor` FOREIGN KEY (`doctorId`) REFERENCES `Users` (`id`);

ALTER TABLE `MedicalExamination` ADD CONSTRAINT `fk_exam_specialty` FOREIGN KEY (`specialtyId`) REFERENCES `MedicalSpecialty` (`id`);

ALTER TABLE `MedicalExamination` ADD CONSTRAINT `fk_exam_patientprofile` FOREIGN KEY (`patientProfileId`) REFERENCES `PatientProfile` (`id`);

ALTER TABLE `Prescription` ADD CONSTRAINT `fk_prescription_exam` FOREIGN KEY (`medicalExaminationId`) REFERENCES `MedicalExamination` (`id`);

ALTER TABLE `Prescription` ADD CONSTRAINT `fk_prescription_doctor` FOREIGN KEY (`doctorId`) REFERENCES `Users` (`id`);

ALTER TABLE `Prescription` ADD CONSTRAINT `fk_prescription_dispensed_by` FOREIGN KEY (`dispensedBy`) REFERENCES `Users` (`id`);

ALTER TABLE `PrescriptionItem` ADD CONSTRAINT `fk_prescription_item_prescription` FOREIGN KEY (`prescriptionId`) REFERENCES `Prescription` (`id`);

ALTER TABLE `PrescriptionItem` ADD CONSTRAINT `fk_prescription_item_medication` FOREIGN KEY (`medicationId`) REFERENCES `Medication` (`id`);

ALTER TABLE `Payment` ADD CONSTRAINT `fk_payment_exam` FOREIGN KEY (`medicalExaminationId`) REFERENCES `MedicalExamination` (`id`);

ALTER TABLE `Payment` ADD CONSTRAINT `fk_payment_user` FOREIGN KEY (`userId`) REFERENCES `Users` (`id`);

ALTER TABLE `LaboratoryTestRecord` ADD CONSTRAINT `fk_lab_record_exam` FOREIGN KEY (`medicalExaminationId`) REFERENCES `MedicalExamination` (`id`);

ALTER TABLE `LaboratoryTestItem` ADD CONSTRAINT `fk_lab_item_record` FOREIGN KEY (`recordId`) REFERENCES `LaboratoryTestRecord` (`id`);

ALTER TABLE `LaboratoryTestItem` ADD CONSTRAINT `fk_lab_item_category` FOREIGN KEY (`categoryId`) REFERENCES `LabTestCategory` (`id`);

ALTER TABLE `ImagingDiagnosticForm` ADD CONSTRAINT `fk_imaging_form_exam` FOREIGN KEY (`medicalExaminationId`) REFERENCES `MedicalExamination` (`id`);

ALTER TABLE `ImagingTestItem` ADD CONSTRAINT `fk_imaging_item_form` FOREIGN KEY (`formId`) REFERENCES `ImagingDiagnosticForm` (`id`);

ALTER TABLE `ImagingTestItem` ADD CONSTRAINT `fk_imaging_item_category` FOREIGN KEY (`categoryId`) REFERENCES `ImagingDiagnosticCategory` (`id`);

ALTER TABLE `MedicalEquipment` ADD CONSTRAINT `fk_equipment_facility` FOREIGN KEY (`facilityId`) REFERENCES `Facility` (`id`);

ALTER TABLE `TimeSlot` ADD CONSTRAINT `fk_timeslot_shift` FOREIGN KEY (`shiftId`) REFERENCES `Shift` (`id`);

ALTER TABLE `WorkSchedule` ADD CONSTRAINT `fk_workschedule_user` FOREIGN KEY (`userId`) REFERENCES `Users` (`id`);

ALTER TABLE `WorkSlot` ADD CONSTRAINT `fk_workslot_schedule` FOREIGN KEY (`scheduleId`) REFERENCES `WorkSchedule` (`id`);

ALTER TABLE `WorkSlot` ADD CONSTRAINT `fk_workslot_timeslot` FOREIGN KEY (`timeSlotId`) REFERENCES `TimeSlot` (`id`);

ALTER TABLE `ChatMessage` ADD CONSTRAINT `fk_chatmessage_user` FOREIGN KEY (`userId`) REFERENCES `Users` (`id`);
