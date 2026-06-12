def clasificar_correo(email):
    remitente = email['from'].lower()
    asunto = email['subject'].lower()
    body = email['body'].lower()
    texto = f"{remitente} {asunto} {body}"

    # Reglas de clasificación
    if any(p in texto for p in ['spam', 'oferta', 'promocion', 'descuento', 'gratis', 'winner', 'ganaste']):
        return {'categoria': 'Spam', 'prioridad': 'Ninguna', 'emoji': '🚫'}
    
    elif any(p in texto for p in ['factura', 'boleta', 'pago', 'cobro', 'vencimiento', 'deuda', 'bcp', 'bbva', 'interbank', 'yape', 'plin']):
        return {'categoria': 'Facturación', 'prioridad': 'Alta', 'emoji': '💰'}
    
    elif any(p in texto for p in ['urgente', 'inmediato', 'asap', 'crítico', 'alerta', 'rechaz', 'fondos insuficientes']):
        return {'categoria': 'Urgente', 'prioridad': 'Alta', 'emoji': '🚨'}
    
    elif any(p in texto for p in ['soporte', 'ticket', 'incidencia', 'error', 'fallo', 'problema', 'ayuda']):
        return {'categoria': 'Soporte', 'prioridad': 'Media', 'emoji': '🔧'}
    
    elif any(p in texto for p in ['cotizacion', 'cotización', 'propuesta', 'proyecto', 'reunión', 'reunion', 'cliente']):
        return {'categoria': 'Cliente', 'prioridad': 'Alta', 'emoji': '👤'}
    
    elif any(p in texto for p in ['seguimiento', 'recordatorio', 'pendiente', 'confirmar', 'responder']):
        return {'categoria': 'Seguimiento', 'prioridad': 'Media', 'emoji': '🔁'}
    
    elif any(p in texto for p in ['empleo', 'trabajo', 'oferta laboral', 'computrabajo', 'linkedin', 'jobs']):
        return {'categoria': 'Empleo', 'prioridad': 'Baja', 'emoji': '💼'}
    
    else:
        return {'categoria': 'General', 'prioridad': 'Baja', 'emoji': '📧'}


def analizar_emails(emails):
    resultados = []
    for email in emails:
        resultado = clasificar_correo(email)
        resultados.append({
            **email,
            'categoria': resultado['categoria'],
            'prioridad': resultado['prioridad'],
            'emoji': resultado['emoji'],
        })
    return resultados


if __name__ == '__main__':
    from gmail_reader import get_emails

    print("Leyendo correos de Gmail...\n")
    emails = get_emails(10)
    resultados = analizar_emails(emails)

    print(f"{'ASUNTO':<45} {'CATEGORÍA':<15} {'PRIORIDAD'}")
    print("-" * 75)
    for r in resultados:
        asunto = r['subject'][:43]
        print(f"{r['emoji']} {asunto:<43} {r['categoria']:<15} {r['prioridad']}")