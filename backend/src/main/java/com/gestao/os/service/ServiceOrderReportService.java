package com.gestao.os.service;

import com.gestao.os.model.dto.serviceorder.ServiceOrderResponse;
import com.gestao.os.model.dto.serviceorder.ServiceOrderItemResponse;
import com.gestao.os.model.dto.serviceorder.PartUsageResponse;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.borders.Border;
import com.itextpdf.layout.borders.SolidBorder;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.LineSeparator;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.kernel.pdf.canvas.draw.SolidLine;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ServiceOrderReportService {

    private final ServiceOrderService serviceOrderService;

    public byte[] generateServiceOrderPdf(UUID id) {
        ServiceOrderResponse os = serviceOrderService.findById(id);

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            DeviceRgb primaryColor = new DeviceRgb(59, 130, 246); // Blue-500
            DeviceRgb grayColor = new DeviceRgb(107, 114, 128); // Gray-500

            // Header
            Table headerTable = new Table(UnitValue.createPercentArray(new float[] { 1, 1 })).useAllAvailableWidth();

            Paragraph title = new Paragraph("GESTÃO OS - OFICINA MECÂNICA")
                    .setFontSize(20)
                    .setBold()
                    .setFontColor(primaryColor);

            Paragraph orderInfo = new Paragraph("Ordem de Serviço #" + os.getOrderNumber() + "\nData: " +
                    os.getEntryDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")))
                    .setTextAlignment(TextAlignment.RIGHT)
                    .setFontColor(grayColor);

            headerTable.addCell(new Cell().add(title).setBorder(Border.NO_BORDER));
            headerTable.addCell(new Cell().add(orderInfo).setBorder(Border.NO_BORDER));
            document.add(headerTable);
            document.add(new Paragraph("\n"));

            // Customer and Vehicle Info
            Table infoTable = new Table(UnitValue.createPercentArray(new float[] { 1, 1 })).useAllAvailableWidth();

            Cell customerCell = new Cell().setBorder(new SolidBorder(grayColor, 1));
            customerCell.add(new Paragraph("DADOS DO CLIENTE").setBold()
                    .setBackgroundColor(new DeviceRgb(243, 244, 246)).setPadding(5));
            customerCell.add(new Paragraph("Nome: " + os.getCustomerName()).setPaddingLeft(5));
            customerCell.add(new Paragraph("Telefone: N/A").setPaddingLeft(5));

            Cell vehicleCell = new Cell().setBorder(new SolidBorder(grayColor, 1));
            vehicleCell.add(new Paragraph("DADOS DO VEÍCULO").setBold().setBackgroundColor(new DeviceRgb(243, 244, 246))
                    .setPadding(5));
            vehicleCell.add(new Paragraph("Modelo: " + os.getVehicleModel()).setPaddingLeft(5));
            vehicleCell.add(new Paragraph("Placa: " + os.getVehiclePlate()).setPaddingLeft(5));

            infoTable.addCell(customerCell);
            infoTable.addCell(vehicleCell);
            document.add(infoTable);
            document.add(new Paragraph("\n"));

            // Description
            document.add(new Paragraph("Relato do Cliente:").setBold());
            document.add(
                    new Paragraph(os.getCustomerComplaint() != null ? os.getCustomerComplaint() : "N/A").setItalic());
            document.add(new Paragraph("\n"));

            document.add(new Paragraph("Diagnóstico Técnico:").setBold());
            document.add(
                    new Paragraph(os.getTechnicalDiagnosis() != null ? os.getTechnicalDiagnosis() : "N/A").setItalic());
            document.add(new Paragraph("\n"));

            // Services Table
            document.add(new Paragraph("SERVIÇOS REALIZADOS").setBold().setFontColor(primaryColor));
            Table servicesTable = new Table(UnitValue.createPercentArray(new float[] { 4, 1, 2, 2 }))
                    .useAllAvailableWidth();
            addTableHeader(servicesTable, "Descrição", "Qtd", "Valor Unit.", "Subtotal");

            BigDecimal totalServices = BigDecimal.ZERO;
            if (os.getItems() != null) {
                for (ServiceOrderItemResponse item : os.getItems()) {
                    servicesTable.addCell(item.getServiceName());
                    servicesTable.addCell(new Cell().add(new Paragraph(String.valueOf(item.getQuantity())))
                            .setTextAlignment(TextAlignment.CENTER));
                    servicesTable.addCell(new Cell().add(new Paragraph(formatCurrency(item.getUnitPrice())))
                            .setTextAlignment(TextAlignment.RIGHT));
                    servicesTable.addCell(new Cell().add(new Paragraph(formatCurrency(item.getTotalPrice())))
                            .setTextAlignment(TextAlignment.RIGHT));
                    totalServices = totalServices.add(item.getTotalPrice());
                }
            }
            document.add(servicesTable);
            document.add(new Paragraph("\n"));

            // Parts Table
            document.add(new Paragraph("PEÇAS E INSUMOS").setBold().setFontColor(primaryColor));
            Table partsTable = new Table(UnitValue.createPercentArray(new float[] { 4, 1, 2, 2 }))
                    .useAllAvailableWidth();
            addTableHeader(partsTable, "Descrição", "Qtd", "Valor Unit.", "Subtotal");

            BigDecimal totalParts = BigDecimal.ZERO;
            if (os.getPartUsages() != null) {
                for (PartUsageResponse part : os.getPartUsages()) {
                    partsTable.addCell(part.getPartName());
                    partsTable.addCell(new Cell().add(new Paragraph(String.valueOf(part.getQuantity())))
                            .setTextAlignment(TextAlignment.CENTER));
                    partsTable.addCell(new Cell().add(new Paragraph(formatCurrency(part.getUnitPrice())))
                            .setTextAlignment(TextAlignment.RIGHT));
                    partsTable.addCell(new Cell().add(new Paragraph(formatCurrency(part.getTotalPrice())))
                            .setTextAlignment(TextAlignment.RIGHT));
                    totalParts = totalParts.add(part.getTotalPrice());
                }
            }
            document.add(partsTable);
            document.add(new Paragraph("\n"));

            // Summary
            Table summaryTable = new Table(UnitValue.createPercentArray(new float[] { 3, 1 })).useAllAvailableWidth();
            summaryTable.addCell(new Cell().add(new Paragraph("Total de Serviços:"))
                    .setTextAlignment(TextAlignment.RIGHT).setBorder(Border.NO_BORDER));
            summaryTable.addCell(new Cell().add(new Paragraph(formatCurrency(totalServices)))
                    .setTextAlignment(TextAlignment.RIGHT).setBorder(Border.NO_BORDER));

            summaryTable.addCell(new Cell().add(new Paragraph("Total de Peças:")).setTextAlignment(TextAlignment.RIGHT)
                    .setBorder(Border.NO_BORDER));
            summaryTable.addCell(new Cell().add(new Paragraph(formatCurrency(totalParts)))
                    .setTextAlignment(TextAlignment.RIGHT).setBorder(Border.NO_BORDER));

            if (os.getDiscountPercent() != null && os.getDiscountPercent().compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal subtotal = totalServices.add(totalParts);
                BigDecimal discountAmount = subtotal.multiply(os.getDiscountPercent()).divide(BigDecimal.valueOf(100));

                summaryTable.addCell(new Cell().add(new Paragraph("Desconto (" + os.getDiscountPercent() + "%):"))
                        .setTextAlignment(TextAlignment.RIGHT).setBorder(Border.NO_BORDER)
                        .setFontColor(ColorConstants.RED));
                summaryTable.addCell(new Cell().add(new Paragraph(formatCurrency(discountAmount)))
                        .setTextAlignment(TextAlignment.RIGHT).setBorder(Border.NO_BORDER)
                        .setFontColor(ColorConstants.RED));
            }

            summaryTable.addCell(new Cell().add(new Paragraph("VALOR TOTAL:")).setTextAlignment(TextAlignment.RIGHT)
                    .setBorder(Border.NO_BORDER).setBold().setFontSize(14));
            summaryTable.addCell(new Cell().add(new Paragraph(formatCurrency(os.getTotalAmount())))
                    .setTextAlignment(TextAlignment.RIGHT).setBorder(Border.NO_BORDER).setBold().setFontSize(14));

            document.add(summaryTable);
            document.add(new Paragraph("\n\n\n\n"));

            // Signatures
            Table sigTable = new Table(UnitValue.createPercentArray(new float[] { 1, 0.2f, 1 })).useAllAvailableWidth();
            sigTable.setMarginTop(30f);
            sigTable.setKeepTogether(true);

            String mechNameText = os.getMechanicName() != null
                    ? "Assinatura do Mecânico (" + os.getMechanicName() + ")"
                    : "Assinatura do Mecânico";

            Cell sigClient = new Cell().setBorder(Border.NO_BORDER).setTextAlignment(TextAlignment.CENTER);
            sigClient.add(new LineSeparator(new SolidLine(1f)).setMarginBottom(5f));
            sigClient.add(new Paragraph("Assinatura do Cliente").setMarginTop(0));

            Cell spacer = new Cell().setBorder(Border.NO_BORDER);

            Cell sigMech = new Cell().setBorder(Border.NO_BORDER).setTextAlignment(TextAlignment.CENTER);
            sigMech.add(new LineSeparator(new SolidLine(1f)).setMarginBottom(5f));
            sigMech.add(new Paragraph(mechNameText).setMarginTop(0));

            sigTable.addCell(sigClient);
            sigTable.addCell(spacer);
            sigTable.addCell(sigMech);

            document.add(sigTable);

            document.close();
            return baos.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF da Ordem de Serviço", e);
        }
    }

    private void addTableHeader(Table table, String... headers) {
        for (String header : headers) {
            Cell cell = new Cell()
                    .setBackgroundColor(new DeviceRgb(59, 130, 246))
                    .setFontColor(ColorConstants.WHITE)
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .add(new Paragraph(header));
            table.addHeaderCell(cell);
        }
    }

    private String formatCurrency(BigDecimal value) {
        if (value == null)
            return "R$ 0,00";
        NumberFormat format = NumberFormat.getCurrencyInstance(new Locale("pt", "BR"));
        return format.format(value);
    }
}
